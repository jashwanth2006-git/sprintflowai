from typing import TypedDict, Dict, Any, List, Optional

class AgentState(TypedDict, total=False):
    workspace_id: str
    project_id: Optional[str]
    workflow_type: str
    current_step: str
    input_data: Dict[str, Any]
    agent_outputs: Dict[str, Any]
    execution_history: List[Dict[str, Any]]
    final_summary: str
    status: str
    total_duration_ms: int
    error: Optional[str]

