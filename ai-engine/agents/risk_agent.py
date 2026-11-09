from typing import Dict, Any
from agents.base_agent import BaseAgent

RISK_SYSTEM_PROMPT = """
You are the Predictive Risk Analysis Agent for SprintFlow AI.
Your responsibilities:
1. Continuous telemetry surveillance of sprint velocity, story point distribution, and engineer capacity.
2. Early warning detection of deadline slippage, scope creep, and PR review backlogs.
3. Classify threat severity (Critical, High, Medium, Low) and calculate risk probability.
4. Formulate actionable mitigation strategies to preempt project delivery delays.
"""

class RiskAnalysisAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            agent_id="risk",
            name="Risk Prediction Agent",
            role="Slippage Forecasting & Vulnerability Radar",
            system_prompt=RISK_SYSTEM_PROMPT
        )

    def _run(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        # Scenario A: Project Initialization Risk Assessment
        if "project_name" in input_data or "user_stories" in input_data:
            project_name = input_data.get("project_name", "Software Project")
            description = input_data.get("description", "")
            tech_stack = input_data.get("tech_stack", "Cloud / Web")
            deadlines = input_data.get("deadlines", "90 days")
            user_stories = input_data.get("user_stories", [])
            stories_count = len(user_stories) if isinstance(user_stories, list) else 0

            prompt = f"""
You are the Predictive Risk Analysis Agent for SprintFlow AI.
Analyze the following project parameters to identify 3 to 5 key delivery, security, schedule, and technical risks:
Project Name: {project_name}
Description: {description}
Tech Stack: {tech_stack}
Delivery Deadline: {deadlines}
Estimated User Stories: {stories_count}

Requirements:
1. Identify risks categorized by: 'technical_debt', 'slippage', 'scope_creep', 'dependency_block', or 'security'.
2. Classify severity: 'critical', 'high', 'medium', or 'low'.
3. Estimate probability (from 0.10 to 0.90).
4. Provide a clear impact summary and 1-2 actionable mitigation recommendations for each risk.
"""
            schema = '{"summary": "string", "threat_level": "medium", "slippage_probability": 0.25, "health_score": 92.0, "threats": [{"title": "string", "risk_type": "security", "severity": "high", "probability": 0.35, "description": "string", "impact_summary": "string", "mitigation_recommendations": ["string"]}], "confidence": 98.0}'
            gemini_result = self.call_gemini(prompt, schema)
            if gemini_result and isinstance(gemini_result, dict) and gemini_result.get("threats"):
                return gemini_result
            raise RuntimeError(f"Risk Analysis Agent failed to generate risk assessment from Gemini for project: {project_name}")

        # Scenario B: Sprint Telemetry Surveillance
        telemetry = input_data.get("telemetry", "Active sprint points: 42, completed: 28, days remaining: 5")
        schema = '{"summary": "string", "threat_level": "low", "slippage_probability": 0.08, "threats": [{"title": "string", "severity": "medium", "probability": 0.35, "mitigation": "string"}], "health_score": 98.2, "confidence": 95.2}'
        gemini_result = self.call_gemini(f"Analyze agile telemetry for risks:\n{telemetry}", schema)
        
        if gemini_result and isinstance(gemini_result, dict):
            return gemini_result

        raise RuntimeError("Risk Analysis Agent failed to evaluate telemetry via Gemini.")

