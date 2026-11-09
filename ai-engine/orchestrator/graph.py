import time
from typing import Dict, Any, List, Optional
from orchestrator.state import AgentState
from agents.product_owner import ProductOwnerAgent
from agents.scrum_master import ScrumMasterAgent
from agents.knowledge_agent import KnowledgeAgent
from agents.meeting_agent import MeetingAgent
from agents.qa_agent import QAAgent
from agents.risk_agent import RiskAnalysisAgent

# Initialize agents
po_agent = ProductOwnerAgent()
sm_agent = ScrumMasterAgent()
knowledge_agent = KnowledgeAgent()
meeting_agent = MeetingAgent()
qa_agent = QAAgent()
risk_agent = RiskAnalysisAgent()

AGENT_REGISTRY = {
    "po": po_agent,
    "sm": sm_agent,
    "knowledge": knowledge_agent,
    "meeting": meeting_agent,
    "qa": qa_agent,
    "risk": risk_agent,
}

# --- Node Execution Functions with Dynamic Upstream Piping ---

def validate_input_node(state: AgentState) -> Dict[str, Any]:
    input_data = state.get("input_data", {})
    project_name = input_data.get("project_name") or input_data.get("name") or "New Agile Project"
    return {
        "current_step": "validated",
        "input_data": {**input_data, "project_name": project_name},
        "agent_outputs": state.get("agent_outputs", {}),
        "execution_history": state.get("execution_history", []),
        "status": "running"
    }

def po_node(state: AgentState) -> Dict[str, Any]:
    start = time.time()
    input_data = state.get("input_data", {})
    try:
        res = po_agent.execute(input_data)
        dur = int((time.time() - start) * 1000)
        record = {
            "node": "po",
            "status": res.get("status", "completed"),
            "duration_ms": dur,
            "agent_name": po_agent.name,
            "confidence": res.get("confidence", 98.0)
        }
        outputs = state.get("agent_outputs", {})
        outputs["po"] = res
        history = list(state.get("execution_history", []))
        history.append(record)
        return {
            "agent_outputs": outputs,
            "execution_history": history,
            "current_step": "po_completed"
        }
    except Exception as e:
        dur = int((time.time() - start) * 1000)
        record = {"node": "po", "status": "failed", "duration_ms": dur, "error": str(e)}
        outputs = state.get("agent_outputs", {})
        outputs["po"] = {"status": "failed", "error": str(e), "output": {}}
        history = list(state.get("execution_history", []))
        history.append(record)
        return {"agent_outputs": outputs, "execution_history": history, "current_step": "po_failed"}

def sm_node(state: AgentState) -> Dict[str, Any]:
    start = time.time()
    input_data = state.get("input_data", {})
    po_output = (state.get("agent_outputs", {}).get("po") or {}).get("output") or {}
    user_stories = po_output.get("user_stories", []) if isinstance(po_output, dict) else []
    
    enriched_input = {
        **input_data,
        "user_stories": user_stories
    }
    try:
        res = sm_agent.execute(enriched_input)
        dur = int((time.time() - start) * 1000)
        record = {
            "node": "sm",
            "status": res.get("status", "completed"),
            "duration_ms": dur,
            "agent_name": sm_agent.name,
            "confidence": res.get("confidence", 98.0)
        }
        outputs = state.get("agent_outputs", {})
        outputs["sm"] = res
        history = list(state.get("execution_history", []))
        history.append(record)
        return {
            "agent_outputs": outputs,
            "execution_history": history,
            "current_step": "sm_completed"
        }
    except Exception as e:
        dur = int((time.time() - start) * 1000)
        record = {"node": "sm", "status": "failed", "duration_ms": dur, "error": str(e)}
        outputs = state.get("agent_outputs", {})
        outputs["sm"] = {"status": "failed", "error": str(e), "output": {}}
        history = list(state.get("execution_history", []))
        history.append(record)
        return {"agent_outputs": outputs, "execution_history": history, "current_step": "sm_failed"}

def qa_node(state: AgentState) -> Dict[str, Any]:
    start = time.time()
    input_data = state.get("input_data", {})
    po_output = (state.get("agent_outputs", {}).get("po") or {}).get("output") or {}
    user_stories = po_output.get("user_stories", []) if isinstance(po_output, dict) else []

    enriched_input = {
        **input_data,
        "user_stories": user_stories
    }
    try:
        res = qa_agent.execute(enriched_input)
        dur = int((time.time() - start) * 1000)
        record = {
            "node": "qa",
            "status": res.get("status", "completed"),
            "duration_ms": dur,
            "agent_name": qa_agent.name,
            "confidence": res.get("confidence", 98.0)
        }
        outputs = state.get("agent_outputs", {})
        outputs["qa"] = res
        history = list(state.get("execution_history", []))
        history.append(record)
        return {
            "agent_outputs": outputs,
            "execution_history": history,
            "current_step": "qa_completed"
        }
    except Exception as e:
        dur = int((time.time() - start) * 1000)
        record = {"node": "qa", "status": "failed", "duration_ms": dur, "error": str(e)}
        outputs = state.get("agent_outputs", {})
        outputs["qa"] = {"status": "failed", "error": str(e), "output": {}}
        history = list(state.get("execution_history", []))
        history.append(record)
        return {"agent_outputs": outputs, "execution_history": history, "current_step": "qa_failed"}

def risk_node(state: AgentState) -> Dict[str, Any]:
    start = time.time()
    input_data = state.get("input_data", {})
    po_output = (state.get("agent_outputs", {}).get("po") or {}).get("output") or {}
    sm_output = (state.get("agent_outputs", {}).get("sm") or {}).get("output") or {}
    user_stories = po_output.get("user_stories", []) if isinstance(po_output, dict) else []
    sprints = sm_output.get("sprints", []) if isinstance(sm_output, dict) else []

    enriched_input = {
        **input_data,
        "user_stories": user_stories,
        "sprints": sprints
    }
    try:
        res = risk_agent.execute(enriched_input)
        dur = int((time.time() - start) * 1000)
        record = {
            "node": "risk",
            "status": res.get("status", "completed"),
            "duration_ms": dur,
            "agent_name": risk_agent.name,
            "confidence": res.get("confidence", 98.0)
        }
        outputs = state.get("agent_outputs", {})
        outputs["risk"] = res
        history = list(state.get("execution_history", []))
        history.append(record)
        return {
            "agent_outputs": outputs,
            "execution_history": history,
            "current_step": "risk_completed"
        }
    except Exception as e:
        dur = int((time.time() - start) * 1000)
        record = {"node": "risk", "status": "failed", "duration_ms": dur, "error": str(e)}
        outputs = state.get("agent_outputs", {})
        outputs["risk"] = {"status": "failed", "error": str(e), "output": {}}
        history = list(state.get("execution_history", []))
        history.append(record)
        return {"agent_outputs": outputs, "execution_history": history, "current_step": "risk_failed"}

def knowledge_node(state: AgentState) -> Dict[str, Any]:
    start = time.time()
    input_data = state.get("input_data", {})
    po_output = (state.get("agent_outputs", {}).get("po") or {}).get("output") or {}
    user_stories = po_output.get("user_stories", []) if isinstance(po_output, dict) else []

    enriched_input = {
        **input_data,
        "user_stories": user_stories
    }
    try:
        res = knowledge_agent.execute(enriched_input)
        dur = int((time.time() - start) * 1000)
        record = {
            "node": "knowledge",
            "status": res.get("status", "completed"),
            "duration_ms": dur,
            "agent_name": knowledge_agent.name,
            "confidence": res.get("confidence", 99.0)
        }
        outputs = state.get("agent_outputs", {})
        outputs["knowledge"] = res
        history = list(state.get("execution_history", []))
        history.append(record)
        return {
            "agent_outputs": outputs,
            "execution_history": history,
            "current_step": "knowledge_completed"
        }
    except Exception as e:
        dur = int((time.time() - start) * 1000)
        record = {"node": "knowledge", "status": "failed", "duration_ms": dur, "error": str(e)}
        outputs = state.get("agent_outputs", {})
        outputs["knowledge"] = {"status": "failed", "error": str(e), "output": {}}
        history = list(state.get("execution_history", []))
        history.append(record)
        return {"agent_outputs": outputs, "execution_history": history, "current_step": "knowledge_failed"}

def meeting_node(state: AgentState) -> Dict[str, Any]:
    start = time.time()
    input_data = state.get("input_data", {})
    try:
        res = meeting_agent.execute(input_data)
        dur = int((time.time() - start) * 1000)
        record = {
            "node": "meeting",
            "status": res.get("status", "completed"),
            "duration_ms": dur,
            "agent_name": meeting_agent.name,
            "confidence": res.get("confidence", 98.0)
        }
        outputs = state.get("agent_outputs", {})
        outputs["meeting"] = res
        history = list(state.get("execution_history", []))
        history.append(record)
        return {
            "agent_outputs": outputs,
            "execution_history": history,
            "current_step": "meeting_completed"
        }
    except Exception as e:
        dur = int((time.time() - start) * 1000)
        record = {"node": "meeting", "status": "failed", "duration_ms": dur, "error": str(e)}
        outputs = state.get("agent_outputs", {})
        outputs["meeting"] = {"status": "failed", "error": str(e), "output": {}}
        history = list(state.get("execution_history", []))
        history.append(record)
        return {"agent_outputs": outputs, "execution_history": history, "current_step": "meeting_failed"}

def finalize_project_init_node(state: AgentState) -> Dict[str, Any]:
    """
    Synthesizes and correlates all generated records across PO, SM, QA, Risk, and Knowledge.
    Creates concrete Kanban task candidates mapped directly to the generated sprints.
    """
    po_out = (state.get("agent_outputs", {}).get("po") or {}).get("output") or {}
    sm_out = (state.get("agent_outputs", {}).get("sm") or {}).get("output") or {}
    qa_out = (state.get("agent_outputs", {}).get("qa") or {}).get("output") or {}
    risk_out = (state.get("agent_outputs", {}).get("risk") or {}).get("output") or {}
    know_out = (state.get("agent_outputs", {}).get("knowledge") or {}).get("output") or {}

    user_stories = po_out.get("user_stories", []) if isinstance(po_out, dict) else []
    sprints = sm_out.get("sprints", []) if isinstance(sm_out, dict) else []
    test_cases = qa_out.get("test_cases", []) if isinstance(qa_out, dict) else []
    threats = risk_out.get("threats", []) if isinstance(risk_out, dict) else []
    doc = know_out.get("document", {}) if isinstance(know_out, dict) else {}
    chunks = know_out.get("chunks", []) if isinstance(know_out, dict) else []

    # Synthesize tasks from user stories mapped to sprints
    tasks = []
    for idx, story in enumerate(user_stories):
        assigned_sprint_num = 1 if idx % 2 == 0 else 2
        tasks.append({
            "key": f"TASK-{idx + 1:03d}",
            "title": story.get("title", f"Task {idx + 1}"),
            "description": f"As a {story.get('as_a', 'user')}, {story.get('i_want', '')}. Acceptance Criteria:\n" + "\n".join([f"- {c}" for c in story.get("acceptance_criteria", [])]),
            "story_points": story.get("story_points", 5),
            "priority": story.get("priority", "medium"),
            "status": "todo",
            "sprint_number": assigned_sprint_num,
            "epic": story.get("epic", "Core Features")
        })

    structured_artifacts = {
        "epics": po_out.get("epics", []),
        "user_stories": user_stories,
        "sprints": sprints,
        "tasks": tasks,
        "test_cases": test_cases,
        "threats": threats,
        "document": doc,
        "document_chunks": chunks,
        "health_score": risk_out.get("health_score", 95.0),
        "velocity_forecast": sm_out.get("velocity_forecast", 25)
    }

    summary = (
        f"Project initialization complete: Generated {len(user_stories)} user stories, "
        f"{len(sprints)} sprints, {len(tasks)} Kanban tasks, {len(test_cases)} QA test cases, "
        f"and {len(threats)} risk assessments with architectural knowledge indexing."
    )

    outputs = state.get("agent_outputs", {})
    outputs["artifacts"] = structured_artifacts

    return {
        "agent_outputs": outputs,
        "final_summary": summary,
        "current_step": "completed",
        "status": "completed"
    }


class MeshOrchestrator:
    """
    SprintFlow AI Multi-Agent Orchestrator
    Implements multi-agent workflows with node-level observability using compiled LangGraph StateGraphs.
    """
    def __init__(self):
        from langgraph.graph import StateGraph, END
        self.StateGraph = StateGraph
        self.END = END
        self.project_init_graph = self._build_project_init_graph()
        self.general_graph = self._build_general_graph()

    def _build_project_init_graph(self):
        """
        Builds the compiled LangGraph DAG for complete Project Initialization:
        validate -> po -> sm -> qa -> risk -> knowledge -> finalize -> END
        """
        workflow = self.StateGraph(AgentState)
        workflow.add_node("validate", validate_input_node)
        workflow.add_node("po", po_node)
        workflow.add_node("sm", sm_node)
        workflow.add_node("qa", qa_node)
        workflow.add_node("risk", risk_node)
        workflow.add_node("knowledge", knowledge_node)
        workflow.add_node("finalize", finalize_project_init_node)

        workflow.set_entry_point("validate")
        workflow.add_edge("validate", "po")
        workflow.add_edge("po", "sm")
        workflow.add_edge("sm", "qa")
        workflow.add_edge("qa", "risk")
        workflow.add_edge("risk", "knowledge")
        workflow.add_edge("knowledge", "finalize")
        workflow.add_edge("finalize", self.END)

        return workflow.compile()

    def _build_general_graph(self):
        """General multi-node fallback graph"""
        workflow = self.StateGraph(AgentState)
        workflow.add_node("po", po_node)
        workflow.add_node("sm", sm_node)
        workflow.add_node("qa", qa_node)
        workflow.add_node("risk", risk_node)
        workflow.add_node("knowledge", knowledge_node)
        workflow.add_node("meeting", meeting_node)

        workflow.set_entry_point("po")
        workflow.add_edge("po", "sm")
        workflow.add_edge("sm", "risk")
        workflow.add_edge("risk", self.END)

        return workflow.compile()

    def run_project_initialization(self, input_data: Dict[str, Any], workspace_id: str, project_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Executes the compiled LangGraph DAG for automatic Project Initialization.
        """
        start_all = time.time()
        initial_state: AgentState = {
            "workspace_id": workspace_id,
            "project_id": project_id,
            "workflow_type": "project_initialization",
            "current_step": "init",
            "input_data": input_data,
            "agent_outputs": {},
            "execution_history": [],
            "final_summary": "",
            "status": "running"
        }

        # Execute compiled LangGraph graph
        final_state = self.project_init_graph.invoke(initial_state)

        total_duration_ms = int((time.time() - start_all) * 1000)
        final_state["total_duration_ms"] = total_duration_ms

        history = final_state.get("execution_history", [])
        completed_nodes = [n["node"] for n in history if n.get("status") == "completed"]
        failed_nodes = [n["node"] for n in history if n.get("status") == "failed"]

        return {
            "workflow_name": "project_initialization",
            "status": "completed" if not failed_nodes else "partially_completed",
            "total_duration_ms": total_duration_ms,
            "nodes_executed": history,
            "completed_nodes": completed_nodes,
            "failed_nodes": failed_nodes,
            "agent_outputs": final_state.get("agent_outputs", {}),
            "artifacts": final_state.get("agent_outputs", {}).get("artifacts", {}),
            "final_summary": final_state.get("final_summary", ""),
            "workspace_id": workspace_id,
            "project_id": project_id
        }

    def run_workflow(self, workflow_type: str, input_data: Dict[str, Any], workspace_id: str, project_id: Optional[str] = None) -> Dict[str, Any]:
        if workflow_type == "project_initialization":
            return self.run_project_initialization(input_data, workspace_id, project_id)

        start_all = time.time()
        state: AgentState = {
            "workspace_id": workspace_id,
            "project_id": project_id,
            "workflow_type": workflow_type,
            "current_step": "init",
            "input_data": input_data,
            "agent_outputs": {},
            "execution_history": [],
            "final_summary": "",
            "status": "running"
        }

        # Dynamic multi-node pipeline mapping
        if workflow_type == "sprint_planning":
            state = {**state, **po_node(state)}
            state = {**state, **sm_node(state)}
            state = {**state, **risk_node(state)}
            state["final_summary"] = "Sprint planning completed: Backlog refined, capacity estimated, and delivery risks analyzed."
        elif workflow_type in ["quality_assurance", "pr_review"]:
            state = {**state, **knowledge_node(state)}
            state = {**state, **qa_node(state)}
            state = {**state, **risk_node(state)}
            state["final_summary"] = "Quality Assurance workflow completed: RAG architectural constraints checked, test suite synthesized, regression risks evaluated."
        elif workflow_type == "standup":
            state = {**state, **meeting_node(state)}
            state = {**state, **sm_node(state)}
            state["final_summary"] = "Standup workflow completed: Transcripts parsed, blocker tickets surfaced, and daily velocity adjusted."
        elif workflow_type == "meeting_processing":
            state = {**state, **meeting_node(state)}
            state = {**state, **knowledge_node(state)}
            state = {**state, **sm_node(state)}
            state["final_summary"] = "Meeting intelligence processed: Transcripts summarized, action items mapped, and tasks prepared for backlog approval."
        elif workflow_type == "knowledge_retrieval":
            state = {**state, **knowledge_node(state)}
            state["final_summary"] = "Knowledge retrieval workflow completed: Semantic search executed across pgvector index with grounded citations."
        elif workflow_type == "full_mesh":
            state = {**state, **po_node(state)}
            state = {**state, **sm_node(state)}
            state = {**state, **knowledge_node(state)}
            state = {**state, **qa_node(state)}
            state = {**state, **risk_node(state)}
            state = {**state, **meeting_node(state)}
            state["final_summary"] = "Full 6-agent collaborative mesh executed: Comprehensive project status, backlog alignment, and operational health synthesized."
        else:
            state = {**state, **po_node(state)}
            state = {**state, **sm_node(state)}
            state["final_summary"] = f"Workflow '{workflow_type}' executed successfully."

        state["status"] = "completed"
        state["total_duration_ms"] = int((time.time() - start_all) * 1000)

        completed_nodes = [n["node"] for n in state.get("execution_history", []) if n.get("status") == "completed"]
        failed_nodes = [n["node"] for n in state.get("execution_history", []) if n.get("status") == "failed"]

        return {
            "workflow_name": workflow_type,
            "status": "completed" if not failed_nodes else "degraded",
            "total_duration_ms": state["total_duration_ms"],
            "nodes_executed": state.get("execution_history", []),
            "completed_nodes": completed_nodes,
            "failed_nodes": failed_nodes,
            "agent_outputs": state.get("agent_outputs", {}),
            "final_summary": state["final_summary"],
            "workspace_id": workspace_id,
            "project_id": project_id
        }

orchestrator = MeshOrchestrator()
