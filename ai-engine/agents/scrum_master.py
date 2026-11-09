from typing import Dict, Any
from agents.base_agent import BaseAgent

SM_SYSTEM_PROMPT = """
You are the Scrum Master Agent for SprintFlow AI.
Your responsibilities:
1. Orchestrate daily standup transcripts and identify blocked team members.
2. Calculate sprint burndown velocity and predict sprint completion percentage.
3. Automatically flag blockers and suggest workload re-balancing actions.
"""

class ScrumMasterAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            agent_id="sm",
            name="Scrum Master Agent",
            role="Standup Summarizer & Velocity Tracker",
            system_prompt=SM_SYSTEM_PROMPT
        )

    def _run(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        # Scenario A: Initial Project Sprint Planning (Project Initialization Workflow)
        if "user_stories" in input_data or "project_name" in input_data:
            project_name = input_data.get("project_name", "Agile Project")
            user_stories = input_data.get("user_stories", [])
            stories_summary = "\n".join([
                f"- {s.get('title')} ({s.get('story_points', 5)} pts, Priority: {s.get('priority', 'medium')})"
                for s in user_stories
            ]) if isinstance(user_stories, list) and user_stories else "General project backlog"

            prompt = f"""
You are the Scrum Master Agent for SprintFlow AI.
Plan 2 to 3 practical Agile Sprints for the following project:
Project: {project_name}

User Stories to Distribute:
{stories_summary}

Requirements:
1. Divide user stories across Sprint 1 and Sprint 2 (and optionally Sprint 3).
2. Set clear, realistic sprint goals for each sprint.
3. Keep sprint durations to 14 days (2 weeks).
4. Calculate total story points per sprint.
5. Provide a realistic velocity forecast based on team capacity.
"""
            schema = '{"summary": "string", "sprints": [{"number": 1, "name": "string", "goal": "string", "duration_days": 14, "total_points": 15, "story_titles": ["string"]}], "velocity_forecast": 25, "recommendations": ["string"], "confidence": 98.0}'
            gemini_result = self.call_gemini(prompt, schema)
            if gemini_result and isinstance(gemini_result, dict) and gemini_result.get("sprints"):
                return gemini_result
            raise RuntimeError(f"Scrum Master Agent failed to generate sprint plan from Gemini for project: {project_name}")

        # Scenario B: Daily Standup Transcript Analysis
        transcript = input_data.get("transcript", "Standup: Team working on Supabase and LangGraph integration.")
        schema = '{"summary": "string", "blockers": [{"member": "string", "issue": "string", "severity": "high"}], "velocity_health": "Optimal", "forecast_completion_pct": 92, "recommendations": ["string"], "confidence": 99.1}'
        gemini_result = self.call_gemini(f"Analyze standup transcript:\n{transcript}", schema)
        
        if gemini_result and isinstance(gemini_result, dict):
            return gemini_result

        raise RuntimeError("Scrum Master Agent failed to analyze standup transcript via Gemini.")

