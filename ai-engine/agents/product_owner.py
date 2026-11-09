from typing import Dict, Any
from agents.base_agent import BaseAgent

PO_SYSTEM_PROMPT = """
You are the autonomous Product Owner Agent for SprintFlow AI.
Your responsibilities:
1. Deconstruct business requirements and epics into prioritized Agile User Stories.
2. Formulate rigorous Gherkin acceptance criteria (Given, When, Then).
3. Estimate business ROI value, technical complexity, and initial story points.
4. Detect duplicate or conflicting user stories across active sprint backlogs.
"""

class ProductOwnerAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            agent_id="po",
            name="Product Owner Agent",
            role="Backlog Refinement & User Story Generation",
            system_prompt=PO_SYSTEM_PROMPT
        )

    def _run(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        project_name = input_data.get("project_name") or input_data.get("name") or "Agile Software Project"
        description = input_data.get("description") or input_data.get("prompt") or "Software platform implementation"
        tech_stack = input_data.get("tech_stack", "Modern Full-Stack Web Architecture")
        objectives = input_data.get("objectives", [])
        objectives_str = "\n- ".join(objectives) if isinstance(objectives, list) and objectives else str(objectives)
        deliverables = input_data.get("deliverables", [])
        deliverables_str = "\n- ".join(deliverables) if isinstance(deliverables, list) and deliverables else str(deliverables)

        prompt = f"""
Deconstruct the following software project into 4 to 6 prioritized, production-ready Agile User Stories and major Epics:
Project: {project_name}
Description: {description}
Tech Stack: {tech_stack}
Core Objectives:
- {objectives_str}
Expected Deliverables:
- {deliverables_str}

For each user story:
1. Provide a concise, clear title.
2. Formulate standard Agile format: As a [persona], I want [capability], So that [benefit].
3. Detail at least 2-3 Gherkin acceptance criteria (Given / When / Then).
4. Assign realistic story points (1, 2, 3, 5, 8, 13) and priority (urgent, high, medium, low).
"""
        schema = '{"summary": "string", "epics": [{"name": "string", "description": "string"}], "user_stories": [{"title": "string", "epic": "string", "as_a": "string", "i_want": "string", "so_that": "string", "acceptance_criteria": ["string"], "story_points": 5, "priority": "high"}], "roi_score": 95, "confidence": 98.0}'
        gemini_result = self.call_gemini(prompt, schema)
        
        if gemini_result and isinstance(gemini_result, dict) and gemini_result.get("user_stories"):
            return gemini_result

        raise RuntimeError(f"Product Owner Agent failed to generate structured user stories from Gemini for project: {project_name}")

