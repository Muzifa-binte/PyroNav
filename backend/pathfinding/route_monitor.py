from datetime import datetime, timezone
from typing import Dict, List, Optional, Set

from events.event_bus import event_bus, Event


class RouteMonitor:
    def __init__(self, db_manager):
        from pathfinding.route_calculator import RouteCalculator
        self.calculator = RouteCalculator(db_manager)
        self.current_route: Optional[Dict] = None
        # Subscribe to hazard change events published by Member 2
        event_bus.subscribe("room_status_changed", self.on_room_hazard_changed)

    def on_room_hazard_changed(self, event: Event):
        room_id = event.data.get("room_id")
        hazard_level = event.data.get("hazard_level")

        if not self.current_route:
            return

        if self._route_affected(room_id, hazard_level):
            print(f"[RouteMonitor] Hazard in '{room_id}' ({hazard_level}) affects route - recalculating.")
            self._recalculate()

    def set_route(self, route: Dict):
        """Called after an initial route is calculated."""
        self.current_route = route

    BLOCKING_LEVELS = ("HIGH_RISK", "CRITICAL")

    def _route_affected(self, room_id: str, hazard_level: str) -> bool:
        route = self.current_route
        if hazard_level in self.BLOCKING_LEVELS:
            
            return room_id in self._rooms_on_route(route)
        # Hazard went down: a previously blocked room may give a (shorter) route again
        return route.get("status") != "ROUTE_FOUND" or room_id in (route.get("hazard_state_snapshot") or [])

    def _rooms_on_route(self, route: Dict) -> Set[str]:
        node_ids: List[str] = route.get("node_ids") or []
        rooms: Set[str] = set(node_ids)
        edge_ids = set(route.get("edge_ids") or [])
        if edge_ids:
            graph = self.calculator._get_graph()
            for node_id in node_ids:
                room = graph["nodes"].get(node_id, {}).get("room_id")
                if room:
                    rooms.add(room)
            for edge_list in graph["edges"].values():
                for edge in edge_list:
                    if edge["edge_id"] in edge_ids:
                        rooms.update(edge.get("via_rooms") or ())
        return rooms

    def _recalculate(self):
        origin = self.current_route.get("origin_node_id")
        if not origin:
            return
        algorithm = self.current_route.get("algorithm") or "dijkstra"
        new_route = self.calculator.calculate_route(origin, algorithm=algorithm)
        self.current_route = new_route

        event_bus.publish_sync(
            Event(
                event_type="route_updated",
                data={**new_route, "reason": "hazard_change"},
            )
        )
        print(f"[RouteMonitor] Route recalculated -> status: {new_route['status']}")
