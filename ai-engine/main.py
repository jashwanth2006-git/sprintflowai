import time
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, Optional
from config import settings
from orchestrator.graph import AGENT_REGISTRY, orchestrator

app = FastAPI(
    title="SprintFlow AI Agentic Engine",
    description="LangGraph Multi-Agent Orchestration & Gemini AI Service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup timestamp for uptime
START_TIME = time.time()

# Request Models
class AgentExecutionRequest(BaseModel):
    workspaceId: str
    projectId: Optional[str] = None
    input: Dict[str, Any] = {}

class OrchestratorRequest(BaseModel):
    workspaceId: str
    projectId: Optional[str] = None
    workflowType: str = "sprint_planning"
    input: Dict[str, Any] = {}

@app.get("/")
def read_root():
    return {
        "service": "SprintFlow AI Agentic Engine",
        "runtime": "Python 3.12 + FastAPI + LangGraph",
        "llm": "Gemini API",
        "status": "online",
        "healthCheck": "/health",
        "agents": "/agents"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "sprintflow-ai-engine",
        "version": "1.0.0",
        "uptime_seconds": int(time.time() - START_TIME),
        "agents_available": list(AGENT_REGISTRY.keys()),
        "gemini_configured": bool(settings.GEMINI_API_KEY)
    }

@app.get("/ready")
def ready_check():
    has_agents = len(AGENT_REGISTRY) >= 6
    return {
        "status": "ready" if has_agents else "degraded",
        "agents_loaded": len(AGENT_REGISTRY),
        "gemini_active": bool(settings.GEMINI_API_KEY)
    }

@app.get("/agents")
def get_agents():
    return {
        "agents": [
            {
                "id": agent.agent_id,
                "name": agent.name,
                "role": agent.role,
                "systemPrompt": agent.system_prompt.strip()
            }
            for agent in AGENT_REGISTRY.values()
        ]
    }

@app.post("/agents/{agent_id}/execute")
def execute_agent(agent_id: str, request: AgentExecutionRequest):
    agent = AGENT_REGISTRY.get(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_id}' not found in registry")
    
    result = agent.execute(request.input)
    return result

@app.post("/orchestrator/run")
def run_orchestration(request: OrchestratorRequest):
    result = orchestrator.run_workflow(
        workflow_type=request.workflowType,
        input_data=request.input,
        workspace_id=request.workspaceId,
        project_id=request.projectId
    )
    return result

@app.post("/orchestrator/project-initialization")
def run_project_initialization_endpoint(request: OrchestratorRequest):
    result = orchestrator.run_project_initialization(
        input_data=request.input,
        workspace_id=request.workspaceId,
        project_id=request.projectId
    )
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)
