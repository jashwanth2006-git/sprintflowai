import time
import json
import re
from typing import Dict, Any, Optional
from config import settings

class BaseAgent:
    def __init__(self, agent_id: str, name: str, role: str, system_prompt: str):
        self.agent_id = agent_id
        self.name = name
        self.role = role
        self.system_prompt = system_prompt
        self.gemini_available = False
        self.last_usage = {
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "total_tokens": 0,
            "estimated_cost_usd": 0.0,
            "model_name": settings.GEMINI_MODEL
        }

        if settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY, transport='rest')
                self.model = genai.GenerativeModel(
                    model_name=settings.GEMINI_MODEL,
                    system_instruction=self.system_prompt
                )
                self.gemini_available = True
            except Exception as e:
                print(f"[{self.name}] Gemini init warning: {e}")

    def call_gemini(self, prompt: str, schema_instruction: Optional[str] = None) -> Optional[Dict[str, Any]]:
        """Call Gemini API with structured output instruction and usage extraction"""
        if not self.gemini_available:
            raise RuntimeError(f"[{self.name}] Gemini API is not available or configured.")

        try:
            full_prompt = prompt
            if schema_instruction:
                full_prompt += f"\n\nRespond ONLY with a valid, raw JSON object (no explanation, no markdown ticks) adhering strictly to this schema:\n{schema_instruction}"

            response = self.model.generate_content(
                full_prompt,
                generation_config={"temperature": 0.2, "max_output_tokens": 4096}
            )
            text = response.text.strip()
            
            # Extract token metadata if available
            usage = getattr(response, "usage_metadata", None)
            if usage:
                prompt_tokens = getattr(usage, "prompt_token_count", 0)
                completion_tokens = getattr(usage, "candidates_token_count", 0)
                total_tokens = getattr(usage, "total_token_count", prompt_tokens + completion_tokens)
                cost = (prompt_tokens / 1000.0) * 0.00125 + (completion_tokens / 1000.0) * 0.005
                self.last_usage = {
                    "prompt_tokens": prompt_tokens,
                    "completion_tokens": completion_tokens,
                    "total_tokens": total_tokens,
                    "estimated_cost_usd": round(cost, 6),
                    "model_name": settings.GEMINI_MODEL
                }

            # Clean markdown code fences if model returned them
            if "```" in text:
                match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
                if match:
                    text = match.group(1).strip()
            
            # Slice strictly between first '{' and last '}' to eliminate leading/trailing commentary
            start_brace = text.find("{")
            end_brace = text.rfind("}")
            if start_brace != -1 and end_brace != -1 and end_brace > start_brace:
                text = text[start_brace:end_brace + 1].strip()

            parsed = json.loads(text)
            return parsed
        except Exception as e:
            print(f"[{self.name}] Gemini generation error: {e}")
            raise RuntimeError(f"[{self.name}] Gemini generation failed: {e}")

    def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Base execution template measuring time and handling errors"""
        start_time = time.time()
        try:
            output = self._run(input_data)
            duration_ms = int((time.time() - start_time) * 1000)
            return {
                "agent_id": self.agent_id,
                "agent_name": self.name,
                "status": "completed",
                "execution_duration_ms": duration_ms,
                "confidence": output.get("confidence", 98.0) if isinstance(output, dict) else 98.0,
                "usage": self.last_usage,
                "output": output
            }
        except Exception as e:
            duration_ms = int((time.time() - start_time) * 1000)
            return {
                "agent_id": self.agent_id,
                "agent_name": self.name,
                "status": "failed",
                "execution_duration_ms": duration_ms,
                "usage": self.last_usage,
                "error": str(e),
                "output": None
            }

    def _run(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        raise NotImplementedError("Subclasses must implement _run()")
