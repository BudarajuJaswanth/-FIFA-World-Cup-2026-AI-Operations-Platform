"""
Mock AI Provider for development and testing.
Returns contextually appropriate responses based on prompt analysis.
"""

from typing import List, Dict
from app.ai.provider import AIProvider
import random


# Pre-built responses keyed by assistant type keywords
MOCK_RESPONSES = {
    "navigation": [
        "Based on the stadium layout, I recommend entering through **Gate B (East Entrance)** — it's the closest to your seating section in Zone 3, Level 2. From the gate, follow the main concourse to the left for approximately 120 meters. You'll find escalators to Level 2 near the food court. Estimated walking time: 4 minutes.\n\n🗺️ **Nearby amenities:**\n- Restrooms: 30m from your seat (Section 215)\n- Food Court: Level 1 Concourse East\n- First Aid: Gate B Medical Station\n- ATM: Main Concourse near Gate A",
        "The fastest route to the **VIP Lounge** from your current location is via the **North Elevator Bank**. Take the elevator to Level 4, then turn right. The VIP entrance is 50 meters ahead with credential verification.\n\n⏱️ Estimated time: 3 minutes\n♿ This route is fully wheelchair accessible.",
        "To reach **Section 108** from Gate D:\n1. Enter through Gate D (South)\n2. Follow the Lower Concourse clockwise\n3. Pass the merchandise store\n4. Section 108 is on your left\n\n📍 Distance: ~200m | ⏱️ Time: 5 min\n\n**Tip:** The concourse can be crowded before kickoff. Consider arriving 45 minutes early.",
    ],
    "crowd": [
        "📊 **Current Crowd Analysis — MetLife Stadium**\n\n| Zone | Occupancy | Status |\n|------|-----------|--------|\n| North Stand | 87% | ⚠️ High |\n| South Stand | 62% | ✅ Normal |\n| East Wing | 91% | 🔴 Critical |\n| West Wing | 55% | ✅ Normal |\n\n**Recommendation:** Redirect incoming fans from Gate A to Gate C to reduce East Wing congestion. Consider opening auxiliary concourse pathways. Current flow rate: 2,400 people/hour at main entrance.",
        "⚠️ **Crowd Alert: Pre-match surge expected**\n\nHistorical data for this venue indicates a 40% increase in arrivals between T-60 and T-30 minutes. Current density in the main concourse is at 73%.\n\n**Suggested Actions:**\n1. Open all auxiliary gates\n2. Deploy additional stewards to Concourse B\n3. Activate crowd flow displays showing less congested routes\n4. Alert food vendors to prepare for peak demand",
    ],
    "transport": [
        "🚆 **Transportation Options to SoFi Stadium**\n\n**Metro (Recommended):**\n- Take the C Line (Green) to Hawthorne/Lennox station\n- Free shuttle bus from station to stadium (runs every 5 min)\n- Total travel time from downtown: ~45 min\n\n🚗 **Driving:**\n- Parking lots open 4 hours before kickoff\n- Lot K (General): $60 | Lot A (Premium): $150\n- Current availability: 67% full\n\n🚌 **Bus:**\n- Route 212: Hollywood Blvd to stadium direct\n- Enhanced service on match days\n\n💡 **AI Tip:** Based on current traffic patterns, departing 3 hours before kickoff by Metro will avoid the congestion peak.",
        "🅿️ **Parking Status Update**\n\n| Lot | Type | Available | Status |\n|-----|------|-----------|--------|\n| Lot A | Premium | 120/800 | ⚠️ Filling |\n| Lot B | General | 890/2000 | ✅ Available |\n| Lot C | General | 450/1500 | ✅ Available |\n| Lot D | Accessible | 45/100 | ✅ Available |\n| Lot E | Bus/RV | 12/50 | ✅ Available |\n\n**Recommendation:** Lot B has the best availability and a 10-minute walk to Gate C.",
    ],
    "accessibility": [
        "♿ **Accessibility Guide — AT&T Stadium**\n\n**Wheelchair Access:**\n- All gates have wheelchair-accessible entrances\n- Elevators located at each corner of the stadium\n- Wheelchair seating available in Sections 101, 201, 301, 401\n- Companion seating adjacent to all wheelchair positions\n\n**Sensory Accommodations:**\n- Sensory room available at Level 2, Room 205\n- Noise-cancelling headphones available at Guest Services\n- Quiet zones designated near Gates A and D\n\n**Visual Assistance:**\n- Audio description service available (channel 7 on stadium radio)\n- Braille signage at all major intersections\n- Guide assistance available — request at any Guest Services desk\n\n**Service Animals:** Welcome at all areas. Relief areas at North and South plazas.",
    ],
    "sustainability": [
        "🌱 **Sustainability Dashboard — Today's Match**\n\n**Carbon Footprint:**\n- Stadium operations: 12.4 tonnes CO₂e\n- Fan transportation (estimated): 285 tonnes CO₂e\n- Total offset credits applied: 180 tonnes\n\n**Waste Management:**\n- Recycling rate (current): 78% ♻️\n- Composting stations: 24 active\n- Single-use plastic eliminated: ✅\n\n**Water Conservation:**\n- Rainwater harvesting: 15,000L collected\n- Low-flow fixtures: 40% water reduction\n\n**🌟 Your Eco-Tips:**\n1. Use the refillable water stations (120+ locations)\n2. Sort waste into the color-coded bins\n3. Consider public transit — saves 4.2kg CO₂ per person vs. driving\n4. Download the digital ticket to reduce paper waste",
    ],
    "emergency": [
        "🚨 **Emergency Assistance Activated**\n\nI understand this is urgent. Here's what to do:\n\n**For Medical Emergencies:**\n1. Signal the nearest steward (wearing yellow vests)\n2. First Aid stations are at every gate entrance\n3. Main medical center: Level 1, near Gate A\n4. Emergency number: Call venue security at ext. 911\n\n**Nearest First Aid to your location:**\n- Gate B Medical Station: 80m east\n- Estimated response time: 2 minutes\n\n**⚠️ Important:** If someone is unconscious or not breathing, begin CPR immediately and signal for help. AED defibrillators are mounted on walls every 100m along the main concourse (marked with green signs).\n\nShall I dispatch security to your location?",
    ],
    "multilingual": [
        "I can help you in multiple languages! 🌍\n\n**Detected language: English**\n\nI support: English, Spanish (Español), French (Français), Portuguese (Português), Arabic (العربية), German (Deutsch), Japanese (日本語), Korean (한국어), Mandarin (中文), and many more.\n\nJust type your message in any language and I'll respond accordingly. I can also help translate stadium announcements, signage, and directions.\n\n¿Cómo puedo ayudarte hoy? | Comment puis-je vous aider? | Wie kann ich Ihnen helfen?",
    ],
    "volunteer": [
        "📋 **Volunteer Dashboard — Your Shift Today**\n\n**Current Assignment:**\n- Role: Fan Assistance Coordinator\n- Zone: Gate C / East Concourse\n- Shift: 14:00 - 22:00 (UTC-5)\n- Break: 17:30 - 18:00\n\n**Today's Tasks:**\n- [x] Check-in at Volunteer HQ (Gate A)\n- [x] Collect radio and credential\n- [ ] Brief at Zone C steward meeting (14:15)\n- [ ] Assist with fan wayfinding\n- [ ] Monitor accessibility needs\n- [ ] Report any incidents via radio\n\n**Team Members in Zone:**\n- Sarah M. (Lead Steward)\n- Carlos R. (Security Liaison)\n- Yuki T. (Medical Standby)\n\n**Tip:** Water stations for volunteers are behind the steward booth at Gate C.",
    ],
}


class MockAIProvider(AIProvider):
    """
    Mock provider that returns pre-built, contextually relevant responses.
    Used for development and testing without requiring real AI API keys.
    """

    async def generate(
        self,
        messages: List[Dict[str, str]],
        system_prompt: str = "",
        temperature: float = 0.7,
        max_tokens: int = 1024,
    ) -> str:
        # Determine assistant type from system prompt or message content
        assistant_type = self._detect_type(system_prompt, messages)
        responses = MOCK_RESPONSES.get(assistant_type, MOCK_RESPONSES["navigation"])
        return random.choice(responses)

    def get_provider_name(self) -> str:
        return "mock"

    def _detect_type(self, system_prompt: str, messages: List[Dict[str, str]]) -> str:
        """Detect assistant type from the system prompt or last user message."""
        text = (system_prompt + " " + (messages[-1]["content"] if messages else "")).lower()

        type_keywords = {
            "navigation": ["navigate", "direction", "find", "where", "route", "gate", "section", "seat", "map"],
            "crowd": ["crowd", "density", "congestion", "flow", "occupancy", "capacity"],
            "transport": ["transport", "parking", "metro", "bus", "train", "drive", "transit", "shuttle", "traffic"],
            "accessibility": ["accessible", "wheelchair", "disability", "sensory", "hearing", "visual", "impair"],
            "sustainability": ["sustain", "green", "carbon", "recycle", "waste", "eco", "environment", "water"],
            "emergency": ["emergency", "fire", "medical", "help", "urgent", "evacuate", "injury", "ambulance", "911"],
            "multilingual": ["translate", "language", "español", "français", "deutsch", "中文", "multilingual"],
            "volunteer": ["volunteer", "shift", "task", "assignment", "schedule", "team", "duty"],
        }

        for assistant_type, keywords in type_keywords.items():
            if any(kw in text for kw in keywords):
                return assistant_type

        # Check system prompt for explicit type
        for t in type_keywords:
            if t in system_prompt.lower():
                return t

        return "navigation"
