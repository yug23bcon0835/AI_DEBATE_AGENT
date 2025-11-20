import uuid
from typing import Any, Dict, Optional

from debate.graph import get_compiled_graph

_chatbot = None


def _get_chatbot():
    global _chatbot
    if _chatbot is None:
        _chatbot = get_compiled_graph()
    return _chatbot


def run_debate(topic: str, *, thread_id: Optional[str] = None) -> Dict[str, Any]:
    """Execute the LangGraph debate workflow and return the final state."""
    if not topic or not topic.strip():
        raise ValueError("Topic must not be empty.")

    chatbot = _get_chatbot()
    resolved_thread_id = thread_id or str(uuid.uuid4())
    config = {"configurable": {"thread_id": resolved_thread_id}}
    payload = {"topic": topic.strip(), "current_round": 0}

    chatbot.invoke(payload, config=config)
    final_state = chatbot.get_state(config)

    if final_state is None:
        raise RuntimeError("Debate graph returned no state for the provided topic.")

    values = dict(final_state.values)
    values.setdefault("topic", topic.strip())
    values.setdefault("stance_a", "")
    values.setdefault("stance_b", "")

    return {"thread_id": resolved_thread_id, **values}
