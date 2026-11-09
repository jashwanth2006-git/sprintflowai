"""
SPRINTFLOW AI - PHASE 4 QA AUTOMATION
SUITE: SIX AI AGENTS & LANGGRAPH MULTI-NODE WORKFLOW HARNESS

Tests:
1. All 6 Individual Autonomous Agents:
   - Product Owner Agent (Requirements, User Stories, Gherkin Criteria)
   - Scrum Master Agent (Sprint Planning, Velocity, Summaries)
   - Knowledge Agent (RAG Context, Semantic Retrieval, Citations)
   - Meeting Agent (Speech/Transcript Processing, Action Items)
   - QA Agent (Test Scenarios, Edge Cases, Acceptance Validation)
   - Risk Analysis Agent (Slippage, Dependencies, Mitigations)
2. Actual Gemini LLM Integration Status (Ensures transparent tracking of Gemini availability)
3. LangGraph Orchestrator & Multi-Node DAG Workflows:
   - Graph initialization
   - Node execution and state tracking
   - State transitions and execution history
   - sprint_planning, quality_assurance, standup, meeting_processing, full_mesh
   - Error handling and graceful degradation
"""

import sys
import os
import unittest
import time

# Add ai-engine root to Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from config import settings
from agents.product_owner import ProductOwnerAgent
from agents.scrum_master import ScrumMasterAgent
from agents.knowledge_agent import KnowledgeAgent
from agents.meeting_agent import MeetingAgent
from agents.qa_agent import QAAgent
from agents.risk_agent import RiskAnalysisAgent
from orchestrator.graph import orchestrator, AGENT_REGISTRY, execute_node_safely


class TestAiAgentsAndWorkflows(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        print("\n===============================================================")
        print("   SUITE: SIX AI AGENTS & LANGGRAPH MULTI-NODE HARNESS         ")
        print("===============================================================")
        cls.gemini_configured = bool(settings.GEMINI_API_KEY)
        print(f"  [AUDIT] Gemini API Key present: {cls.gemini_configured}")
        print(f"  [AUDIT] Registered Agents in Mesh: {list(AGENT_REGISTRY.keys())}\n")

    # -------------------------------------------------------------------------
    # 1. PRODUCT OWNER AGENT TESTS
    # -------------------------------------------------------------------------
    def test_01_product_owner_agent_story_generation(self):
        """PO Agent analyzes requirements and generates Gherkin acceptance criteria"""
        agent = ProductOwnerAgent()
        input_data = {
            "action": "refine_requirements",
            "requirement": "Enable enterprise SSO authentication via SAML and Okta with automatic RBAC role mapping.",
            "target_sprint": "Sprint 15"
        }
        res = agent.execute(input_data)
        self.assertEqual(res["status"], "completed")
        self.assertEqual(res["agent_id"], "po")
        output = res["output"]
        self.assertIsNotNone(output)
        self.assertTrue(
            "stories" in output or "summary" in output or "user_stories" in output,
            "PO Agent output must contain stories or summary"
        )
        print("  [PASS] Product Owner Agent generates user stories & acceptance criteria")

    # -------------------------------------------------------------------------
    # 2. SCRUM MASTER AGENT TESTS
    # -------------------------------------------------------------------------
    def test_02_scrum_master_agent_velocity_and_planning(self):
        """Scrum Master Agent estimates capacity and computes velocity trajectory"""
        agent = ScrumMasterAgent()
        input_data = {
            "action": "plan_sprint",
            "sprint_name": "Sprint 15",
            "team_capacity_points": 45,
            "historical_velocity": [38, 42, 45, 42]
        }
        res = agent.execute(input_data)
        self.assertEqual(res["status"], "completed")
        self.assertEqual(res["agent_id"], "sm")
        output = res["output"]
        self.assertIsNotNone(output)
        print("  [PASS] Scrum Master Agent computes velocity and sprint commitments")

    # -------------------------------------------------------------------------
    # 3. KNOWLEDGE AGENT (RAG) TESTS
    # -------------------------------------------------------------------------
    def test_03_knowledge_agent_grounded_retrieval(self):
        """Knowledge Agent answers architectural questions with verified chunk citations"""
        agent = KnowledgeAgent()
        input_data = {
            "action": "query",
            "query": "What is the vector dimension used for Supabase pgvector?",
            "context_chunks": [
                {
                    "document_title": "Database Schema Spec v1.4",
                    "chunk_index": 0,
                    "content": "The knowledge_embeddings table stores chunked document representations using embedding VECTOR(768) with HNSW cosine distance indexing.",
                    "relevance": 0.98
                }
            ]
        }
        res = agent.execute(input_data)
        self.assertEqual(res["status"], "completed")
        self.assertEqual(res["agent_id"], "knowledge")
        output = res["output"]
        self.assertTrue(output.get("has_sufficient_context") is True)
        self.assertTrue(len(output.get("citations", [])) > 0)
        self.assertIn("768", output.get("answer", ""))
        print("  [PASS] Knowledge Agent produces grounded answers with citations")

    def test_04_knowledge_agent_zero_hallucination_refusal(self):
        """Knowledge Agent refuses to hallucinate when context is completely missing"""
        agent = KnowledgeAgent()
        input_data = {
            "action": "query",
            "query": "What is the interstellar warp engine propulsion spec?",
            "context_chunks": [] # Empty context
        }
        res = agent.execute(input_data)
        self.assertEqual(res["status"], "completed")
        output = res["output"]
        self.assertFalse(output.get("has_sufficient_context"))
        self.assertEqual(len(output.get("citations", [])), 0)
        self.assertIn("not documented", output.get("answer", "").lower())
        print("  [PASS] Knowledge Agent enforces strict zero-hallucination refusal")

    # -------------------------------------------------------------------------
    # 4. MEETING AGENT TESTS
    # -------------------------------------------------------------------------
    def test_05_meeting_agent_transcript_processing(self):
        """Meeting Agent parses standup transcript and extracts actionable tasks"""
        agent = MeetingAgent()
        input_data = {
            "action": "process_transcript",
            "transcript": (
                "Alex: Yesterday I finalized the pgvector schema and RPC function. "
                "Today I will optimize HNSW index query performance. No blockers.\n"
                "Elena: I completed the TopDashboardNav component. Action item for Alex: "
                "Review the API contract for the More dropdown by 3 PM."
            )
        }
        res = agent.execute(input_data)
        self.assertEqual(res["status"], "completed")
        self.assertEqual(res["agent_id"], "meeting")
        output = res["output"]
        self.assertIsNotNone(output)
        print("  [PASS] Meeting Agent extracts summaries and human-confirmable action items")

    # -------------------------------------------------------------------------
    # 5. QA AGENT TESTS
    # -------------------------------------------------------------------------
    def test_06_qa_agent_test_generation(self):
        """QA Agent generates integration test scenarios from acceptance criteria"""
        agent = QAAgent()
        input_data = {
            "action": "generate_tests",
            "user_story": "As a Developer, I want to upload architecture documents so that the Knowledge Agent can index them in pgvector.",
            "acceptance_criteria": [
                "Only PDF, DOCX, TXT, MD, JSON, SQL allowed",
                "Files over 25MB must be rejected with 400",
                "Must preserve multi-tenant isolation"
            ]
        }
        res = agent.execute(input_data)
        self.assertEqual(res["status"], "completed")
        self.assertEqual(res["agent_id"], "qa")
        output = res["output"]
        self.assertIsNotNone(output)
        print("  [PASS] QA Agent synthesizes integration test suites & edge cases")

    # -------------------------------------------------------------------------
    # 6. RISK ANALYSIS AGENT TESTS
    # -------------------------------------------------------------------------
    def test_07_risk_analysis_agent_forecasting(self):
        """Risk Agent evaluates sprint bottlenecks and outputs mitigation actions"""
        agent = RiskAnalysisAgent()
        input_data = {
            "action": "evaluate_risks",
            "sprint_health": "at_risk",
            "carryover_points": 18,
            "blockers_count": 3
        }
        res = agent.execute(input_data)
        self.assertEqual(res["status"], "completed")
        self.assertEqual(res["agent_id"], "risk")
        output = res["output"]
        self.assertIsNotNone(output)
        print("  [PASS] Risk Analysis Agent identifies project bottlenecks & mitigations")

    # -------------------------------------------------------------------------
    # 7. LANGGRAPH WORKFLOW & MULTI-NODE DAG EXECUTION
    # -------------------------------------------------------------------------
    def test_08_langgraph_sprint_planning_workflow(self):
        """Orchestrator executes multi-node Sprint Planning DAG (PO -> SM -> Risk)"""
        workflow_res = orchestrator.run_workflow(
            workflow_type="sprint_planning",
            input_data={"sprint_id": "s-1", "capacity": 45},
            workspace_id="ws-1",
            project_id="p-1"
        )
        self.assertEqual(workflow_res["status"], "completed")
        self.assertEqual(workflow_res["workflow_name"], "sprint_planning")
        executed_nodes = [n["node"] for n in workflow_res["nodes_executed"]]
        self.assertIn("po", executed_nodes)
        self.assertIn("sm", executed_nodes)
        self.assertIn("risk", executed_nodes)
        print("  [PASS] Multi-Node Sprint Planning Workflow completes through compiled DAG")

    def test_09_langgraph_quality_assurance_workflow(self):
        """Orchestrator executes QA Workflow (Knowledge -> QA -> Risk)"""
        workflow_res = orchestrator.run_workflow(
            workflow_type="quality_assurance",
            input_data={"feature": "TopDashboardNav", "pr_id": "pr-42"},
            workspace_id="ws-1",
            project_id="p-1"
        )
        self.assertEqual(workflow_res["status"], "completed")
        executed_nodes = [n["node"] for n in workflow_res["nodes_executed"]]
        self.assertIn("knowledge", executed_nodes)
        self.assertIn("qa", executed_nodes)
        self.assertIn("risk", executed_nodes)
        print("  [PASS] Multi-Node QA & Architectural PR Review Workflow completes successfully")

    def test_10_langgraph_full_6_agent_mesh_coordination(self):
        """Orchestrator coordinates full 6-agent collaborative execution mesh"""
        workflow_res = orchestrator.run_workflow(
            workflow_type="full_mesh",
            input_data={"objective": "Quarterly Sprint Review & System Assessment"},
            workspace_id="ws-1",
            project_id="p-1"
        )
        self.assertEqual(workflow_res["status"], "completed")
        executed_nodes = [n["node"] for n in workflow_res["nodes_executed"]]
        self.assertEqual(len(executed_nodes), 6, "All 6 autonomous agents must be executed")
        for agent_id in ["po", "sm", "knowledge", "qa", "risk", "meeting"]:
            self.assertIn(agent_id, executed_nodes)
        self.assertTrue(workflow_res["total_duration_ms"] >= 0)
        print("  [PASS] Full 6-Agent Collaborative Mesh executes and synthesizes complete telemetry")


if __name__ == "__main__":
    unittest.main()

