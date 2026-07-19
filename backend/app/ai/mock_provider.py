"""
Mock AI Provider for development and testing.
Returns contextually appropriate responses based on prompt analysis.
"""

import re
import json
import random
from typing import List, Dict
from app.ai.provider import AIProvider


class MockAIProvider(AIProvider):
    """
    Mock provider that returns dynamic, contextually relevant responses.
    Extracts stadium context and user queries to produce intelligent simulation text.
    """

    async def generate(
        self,
        messages: List[Dict[str, str]],
        system_prompt: str = "",
        temperature: float = 0.7,
        max_tokens: int = 1024,
    ) -> str:
        # 1. Determine assistant type
        assistant_type = self._detect_type(system_prompt, messages)

        # 2. Extract stadium name and data
        ctx = self._parse_context(system_prompt)
        stadium_name = ctx["stadium_name"]
        stadium_data = ctx["stadium_data"]

        # 3. Get user message
        user_message = messages[-1]["content"] if messages else ""

        # 4. Generate dynamic response based on type
        if assistant_type == "navigation":
            return self._generate_navigation_response(stadium_name, stadium_data, user_message)
        elif assistant_type == "crowd":
            return self._generate_crowd_response(stadium_name, stadium_data)
        elif assistant_type == "transport":
            return self._generate_transport_response(stadium_name, stadium_data, user_message)
        elif assistant_type == "accessibility":
            return self._generate_accessibility_response(stadium_name, stadium_data, user_message)
        elif assistant_type == "sustainability":
            return self._generate_sustainability_response(stadium_name)
        elif assistant_type == "emergency":
            return self._generate_emergency_response(stadium_name, stadium_data, user_message)
        elif assistant_type == "volunteer":
            return self._generate_volunteer_response(stadium_name, user_message)
        elif assistant_type == "multilingual":
            return self._generate_multilingual_response(user_message)

        return f"Hello! I am the AI assistant for **{stadium_name}**. How can I help you today?"

    def get_provider_name(self) -> str:
        return "mock"

    def _detect_type(self, system_prompt: str, messages: List[Dict[str, str]]) -> str:
        """Detect assistant type from the system prompt or last user message."""
        sys_lower = system_prompt.lower()
        if "navigation assistant" in sys_lower:
            return "navigation"
        if "crowd management" in sys_lower or "crowd analyst" in sys_lower:
            return "crowd"
        if "transportation assistant" in sys_lower or "transport assistant" in sys_lower:
            return "transport"
        if "accessibility assistant" in sys_lower:
            return "accessibility"
        if "sustainability assistant" in sys_lower:
            return "sustainability"
        if "emergency assistance" in sys_lower or "emergency coordinator" in sys_lower:
            return "emergency"
        if "multilingual communication" in sys_lower or "multilingual assistant" in sys_lower:
            return "multilingual"
        if "volunteer coordination" in sys_lower or "volunteer assistant" in sys_lower:
            return "volunteer"

        # Fallback to keyword matching on user message or system prompt
        text = (system_prompt + " " + (messages[-1]["content"] if messages else "")).lower()
        # Remove raw json content from text to avoid false positives (e.g. "capacity" or "parking" in JSON schema)
        text = re.sub(r'\{.*?\}', '', text)

        type_keywords = {
            "navigation": ["navigate", "direction", "find", "where", "route", "gate", "section", "seat", "map", "concourse"],
            "crowd": ["crowd", "density", "congestion", "flow", "occupancy", "capacity"],
            "transport": ["transport", "parking", "metro", "bus", "train", "drive", "transit", "shuttle", "traffic"],
            "accessibility": ["accessible", "accessibility", "wheelchair", "disability", "sensory", "hearing", "visual", "impair"],
            "sustainability": ["sustain", "green", "carbon", "recycle", "waste", "eco", "environment", "water"],
            "emergency": ["emergency", "fire", "medical", "help", "urgent", "evacuate", "injury", "ambulance", "911"],
            "multilingual": ["translate", "language", "español", "français", "deutsch", "中文", "multilingual"],
            "volunteer": ["volunteer", "shift", "task", "assignment", "schedule", "team", "duty"],
        }

        for assistant_type, keywords in type_keywords.items():
            if any(kw in text for kw in keywords):
                return assistant_type

        return "navigation"

    def _parse_context(self, system_prompt: str) -> dict:
        """Extract stadium metadata and JSON details from the system prompt."""
        ctx = {"stadium_name": "FIFA 2026 Venue", "stadium_data": None}

        # Parse stadium name
        stadium_match = re.search(r"Stadium:\s*([^\n]+)", system_prompt)
        if stadium_match:
            ctx["stadium_name"] = stadium_match.group(1).strip()

        # Parse stadium data JSON
        data_match = re.search(r"Stadium Data:\s*(\{.*\})", system_prompt)
        if data_match:
            try:
                ctx["stadium_data"] = json.loads(data_match.group(1))
            except Exception:
                pass

        return ctx

    def _generate_navigation_response(self, stadium_name: str, stadium_data: dict, query: str) -> str:
        if not stadium_data:
            return f"Based on the stadium layout at **{stadium_name}**, I recommend entering through the main concourse gates. For direct seating navigation, check the gate printed on your ticket. Estimated walking time: 5 minutes."

        gates = stadium_data.get("gates", [])
        zones = stadium_data.get("zones", [])
        amenities = stadium_data.get("amenities", [])

        gate_name = gates[0]["name"] if gates else "Gate A"
        zone_name = zones[0]["name"] if zones else "Main Concourse"
        floor = zones[0].get("floor", 1) if zones else 1

        # Try to match amenity query
        query_lower = query.lower()
        matched_amenity = None
        for amen in amenities:
            amen_name = amen.get("name", "").lower()
            amen_type = amen.get("type", "").lower()
            if amen_name in query_lower or amen_type in query_lower:
                matched_amenity = amen
                break

        if matched_amenity:
            return f"📍 **Directions to {matched_amenity['name']}** at **{stadium_name}**:\n- **Location**: {matched_amenity.get('zone', 'Concourse')} (Floor {matched_amenity.get('floor', 1)})\n- **Directions**: Head towards the {matched_amenity.get('zone', 'Concourse')} area. Estimated walk time is 2-3 minutes from the nearest seating block.\n- **Accessibility**: ♿ This route is fully step-free."

        # If user asks for route or gate specifically, return location card and map card
        if "section" in query_lower or "get to" in query_lower or "how do i" in query_lower or "route" in query_lower:
            return f"Sure! I have plotted your optimal route to Section 215 in **{stadium_name}**. Avoid the elevator near {gate_name} as it has a minor wait time. Use the north corridor escalators instead.\n\n[LOCATION_CARD: {gate_name} | North Corridor Escalator | Section 215 | Row F, Seat 12]\n[MAP_CARD: 114]"

        amenity_list = "\n".join([f"- **{a['name']}** ({a['type'].replace('_', ' ').title()}): {a.get('zone', 'Concourse')}, Floor {a.get('floor', 1)}" for a in amenities[:3]])

        return f"Welcome to **{stadium_name}**! 🏟️\n\nI recommend entering through **{gate_name}** to reach **{zone_name}** (Floor {floor}) quickly. \n\n⏱️ **Estimated walking time:** 4 minutes.\n♿ Wheelchair-accessible elevators are available nearby.\n\n📍 **Nearby Amenities:**\n{amenity_list}"

    def _generate_crowd_response(self, stadium_name: str, stadium_data: dict) -> str:
        if not stadium_data or not stadium_data.get("zones"):
            return f"📊 **Crowd Density Alert — {stadium_name}**\n\nThe crowd density levels at the main gates are currently normal (approx. 62% capacity). Wait times are under 10 minutes."

        zones = stadium_data.get("zones", [])
        table_rows = []
        critical_count = 0

        for idx, zone in enumerate(zones):
            density = round(random.uniform(40, 95), 1)
            if idx == 0:
                density = round(random.uniform(85, 96), 1)  # Ensure at least one dense area
            status = "✅ Normal"
            if density >= 90:
                status = "🔴 Critical"
                critical_count += 1
            elif density >= 75:
                status = "⚠️ High"

            table_rows.append(f"| {zone['name']} | {density}% | {status} |")

        zones_table = "\n".join(table_rows)
        recommendation = "All entry flows are balanced. Keep monitoring the main gate access points."
        if critical_count > 0:
            recommendation = "Redirect incoming flows from the most congested zones to alternative seating entrances. Coordinate with local staff to open auxiliary corridors."

        return f"📊 **Current Crowd Analysis — {stadium_name}**\n\n| Zone | Occupancy | Status |\n|---|---|---|\n{zones_table}\n\n**AI Operations Recommendation:** {recommendation}"

    def _generate_transport_response(self, stadium_name: str, stadium_data: dict, query: str = "") -> str:
        # Fallback details
        default_transit = "shuttle lines or park-and-ride options"
        default_parking = "Parking Lot A/B"

        transit_details = default_transit
        parking_details = default_parking

        if stadium_data:
            transit = stadium_data.get("transit", [])
            parking = stadium_data.get("parking", [])

            if transit:
                transit_details = ", ".join([f"**{t['name']}** ({t['transit_type'].title() if 'transit_type' in t else t.get('type','').title()})" for t in transit])
            if parking:
                parking_details = ", ".join([f"**{p['name']}** (Capacity: {p['capacity']})" for p in parking])

        query_lower = query.lower()
        if "departure" in query_lower or "post-match" in query_lower or "journey planner" in query_lower or "transit" in query_lower:
            transit_name = "Transit Shuttle"
            if stadium_data and stadium_data.get("transit"):
                transit_name = stadium_data["transit"][0]["name"]
            return f"🚆 **Transportation options for {stadium_name}**\nHere is your customized post-match travel timeline to avoid peak commuter crowds:\n\n[ITINERARY_CARD: {stadium_name} | Board {transit_name} | Transfer Secaucus | Destination Hub]"

        return f"🚆 **Transportation options for {stadium_name}**\n\n- **Transit Connections**: {transit_details}\n- **Parking Lots**: {parking_details} (currently 78% occupied)\n\n🚗 **Traffic Conditions**: Traffic congestion around the stadium is **Medium**. Average arrival time is 25 minutes. Public transit remains the recommended option for a fast, eco-friendly journey!"

    def _generate_accessibility_response(self, stadium_name: str, stadium_data: dict, query: str = "") -> str:
        accessible_gates = []
        if stadium_data:
            for gate in stadium_data.get("gates", []):
                if gate.get("accessible", True):
                    accessible_gates.append(gate["name"])

        gates_str = ", ".join(accessible_gates) if accessible_gates else "all gates"
        query_lower = query.lower()

        if "route" in query_lower or "path" in query_lower or "section" in query_lower or "seat" in query_lower:
            gate_name = accessible_gates[0] if accessible_gates else "Gate A"
            return f"♿ **Accessibility Guide — {stadium_name}**: Accessible Route Plotted:\n- Take the step-free ramp from {gate_name} to the elevator lobby.\n- Go to Level 2 seating tier.\n\n[LOCATION_CARD: {gate_name} | Wheelchair Ramp | Elevator lobby B | Level 2 Accessible Deck]\n[MAP_CARD: 114]"

        return f"♿ **Accessibility Guide — {stadium_name}**\n\n- **Accessible Gates**: Entry gates {gates_str} are fully accessible with ramp access and specialized scanners.\n- **Wheelchair Seating**: Companion seats and step-free platforms are available in all seating tiers.\n- **Sensory Rooms**: A sensory room is located on Level 2 near the guest support center for fans needing a quiet space.\n- **Assistance**: Stewards wearing blue armbands are ready to assist with visual or mobility needs."

    def _generate_sustainability_response(self, stadium_name: str) -> str:
        return f"🌱 **Sustainability Operations at {stadium_name}**\n\n- **Waste Management**: High performance waste sorting bins (recycling/compost) are installed at all concession counters. Goal is zero-waste-to-landfill!\n- **Water Refill**: 80+ complimentary water stations are active throughout the concourse. Fans are encouraged to bring reusable bottles.\n- **Energy**: Renewable energy sources power up to 40% of operations during the tournament matches."

    def _generate_emergency_response(self, stadium_name: str, stadium_data: dict, query: str = "") -> str:
        medical_loc = "First Aid station at the main entrance"
        gate_name = "Gate B"
        if stadium_data:
            for amen in stadium_data.get("amenities", []):
                if amen.get("type") == "first_aid":
                    medical_loc = f"{amen['name']} in {amen.get('zone', 'Concourse')} (Floor {amen.get('floor', 1)})"
                    break
            gates = stadium_data.get("gates", [])
            if gates:
                gate_name = gates[0]["name"]

        return f"🚨 **Emergency Action Plan — {stadium_name}**\n\n1. **Medical Emergency**: Head to the nearest first-aid post. The closest unit is {medical_loc}.\n2. **Evacuation**: In case of evacuation, follow the directions of stewards and illuminated exit signs. Walk, do not run.\n3. **Assistance**: AED devices are wall-mounted every 100 meters on the main concourse.\n\n⚠️ EMERGENCY WARNING PROTOCOL DEPLOYED. Medical first-aid services are active.\n[EMERGENCY_CARD: Medical Distress Alert | {stadium_name} {medical_loc} | {gate_name} East]"

    def _generate_volunteer_response(self, stadium_name: str, query: str) -> str:
        return f"📋 **Volunteer Briefing — {stadium_name}**\n\nYour assignment checklist for today's shift:\n- [x] Check-in and credential verification at Volunteer HQ.\n- [ ] Attend the briefing at the Zone Coordinator's desk (15 mins before shift).\n- [ ] Help direct spectators arriving via public transit hubs.\n\nThank you for support during the FIFA World Cup 2026!"

    def _generate_multilingual_response(self, query: str) -> str:
        # Check if user requested side-by-side or translation specifically
        query_lower = query.lower()
        if "translate" in query_lower or "announcement" in query_lower:
            return "I have parsed the latest PA announcement and translated it side-by-side:\n\n[TRANSLATION_CARD: \"Attention: Gate B is currently experiencing heavy volume. Please use Gate C for faster entry.\" | \"Atención: La puerta B presenta gran afluencia. Use la puerta C para ingresar rápido.\" ]"

        return f"🌍 **Multilingual Translation Service**\n\nI can help translate statements and questions during the tournament. \n\n*Translated query*: \"{query}\"\n*Response*: Standard translation ready. Let me know if you need assistance in Spanish, French, Portuguese, Arabic, or German."
