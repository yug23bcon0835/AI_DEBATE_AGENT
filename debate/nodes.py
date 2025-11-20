from debate.prompts import SYSTEM_STANCE, SYSTEM_DEBATER, SYSTEM_REBUTTAL, SYSTEM_JUDGE, JUDGE_FORMAT
from debate.state import DebateState
from debate.llm import _llm
from debate.utils import format_markdown_summary


def _extract_content(response):
    if response is None:
        return ""
    content = getattr(response, "content", None)
    if isinstance(content, list):
        text_chunks = []
        for chunk in content:
            if isinstance(chunk, dict):
                text_chunks.append(chunk.get("text", ""))
            else:
                text_chunks.append(str(chunk))
        return "".join(text_chunks)
    if content is not None:
        return str(content)
    return str(response)


def stance_generator(state: DebateState):
    topic = state["topic"]
    chain = _llm(SYSTEM_STANCE)
    resp = chain.invoke({"input": f"Topic: {topic}\nReturn two opposing labels as 'A: ...' and 'B: ...'"})
    text = resp.content.strip()
    stance_a, stance_b = "Pro", "Con"
    # naive parse
    for line in text.splitlines():
        if line.lower().startswith("a:"):
            stance_a = line.split(":", 1)[1].strip()
        if line.lower().startswith("b:"):
            stance_b = line.split(":", 1)[1].strip()
    state['stance_a'] = stance_a
    state['stance_b'] = stance_b
    return {
        "stance_a": stance_a,
        "stance_b": stance_b
    }


def debater_a(state: DebateState):
    stance = state["stance_a"]
    topic = state["topic"]
    chain = _llm(SYSTEM_DEBATER)
    response = chain.invoke({
        "input": f"Debate topic: {topic}\nYour stance: {stance}\nWrite an opening argument (150-250 words)."
    })
    argument_text = _extract_content(response)
    state['argument_a'] = argument_text
    return {
    "argument_a": argument_text
    }


def debater_b(state: DebateState):
    stance = state["stance_b"]
    topic = state["topic"]
    chain = _llm(SYSTEM_DEBATER)
    response = chain.invoke({
        "input": f"Debate topic: {topic}\nYour stance: {stance}\nWrite an opening argument (150-250 words)."
    })
    argument_text = _extract_content(response)
    state['argument_b'] = argument_text
    return {
    "argument_b": argument_text
    }


def rebuttal_a(state: DebateState):
    chain = _llm(SYSTEM_REBUTTAL)
    response = chain.invoke({
        "input": (
            f"Topic: {state['topic']}\n"
            f"Your stance A: {state['stance_a']}\n"
            f"Opponent B's last: {state['argument_b'] if state['current_round'] == 0 else state['rebuttals_b']}\n"
            f"Write a concise rebuttal (80-150 words)."
        ),
        "side": "A"
    })
    rebuttal_text = _extract_content(response)
    state['rebuttals_a'] = rebuttal_text
    return {
    "rebuttals_a": rebuttal_text
    }


def rebuttal_b(state: DebateState):
    chain = _llm(SYSTEM_REBUTTAL)
    response = chain.invoke({
        "input": (
            f"Topic: {state['topic']}\n"
            f"Your stance B: {state['stance_b']}\n"
            f"Opponent A's last: {state['argument_a'] if state['current_round'] == 0 else state['rebuttals_a']}\n"
            f"Write a concise rebuttal (80-150 words)."
        ),
        "side": "B"
    })
    rebuttal_text = _extract_content(response)
    state['rebuttals_b'] = rebuttal_text
    return {
    "rebuttals_b": rebuttal_text
    }


def judge(state: DebateState):
    chain = _llm(SYSTEM_JUDGE)
    pack = (
        f"{JUDGE_FORMAT}"
    )
    response = chain.invoke({"input": pack})
    verdict_text = _extract_content(response)
    state['verdict'] = verdict_text
    return {
    "verdict": verdict_text
    }


def assemble_output(state: DebateState):
    text = format_markdown_summary(state)
    state['final_markdown'] = text
    return {
    "final_markdown": text
    }
