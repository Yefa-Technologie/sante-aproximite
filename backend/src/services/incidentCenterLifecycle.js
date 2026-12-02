import { enqueueIncidentNotifications } from "./incidentNotifications.js";
export async function requeueInactiveCenter(db,baseId,actorId) {
  for(const [kind,table] of [["medical","emergency_reports"],["security","security_alerts"]]) {
    const active=await db.query(`SELECT id,status FROM ${table} WHERE assigned_base_id=$1 AND status IN ('NEW','ACKNOWLEDGED','EN_ROUTE','ON_SITE') FOR UPDATE`,[baseId]);
    for(const prior of active.rows) {
      await db.query(`UPDATE ${table} SET assigned_base_id=NULL,assignment_reason='INACTIVE_CENTER',status='PENDING_ASSIGNMENT',handled_by=NULL,handled_at=NULL${kind==="medical"?",team_latitude=NULL,team_longitude=NULL,team_note=NULL":""} WHERE id=$1`,[prior.id]);
      await db.query("DELETE FROM incident_grants WHERE kind=$1 AND report_id=$2",[kind,prior.id]);
      const event=await db.query(`INSERT INTO incident_history(kind,report_id,actor_id,event,from_status,to_status,from_base_id,reason)
        VALUES($1,$2,$3,'CENTER_DEACTIVATED',$4,'PENDING_ASSIGNMENT',$5,'Centre affecté désactivé : réaffectation nécessaire') RETURNING id`,[kind,prior.id,actorId,prior.status,baseId]);
      await enqueueIncidentNotifications(db,kind,prior.id,`CENTER_DEACTIVATED_${event.rows[0].id}`);
    }
  }
}

// When zones change, incidents still waiting for a center (created before the zone existed)
// are routed to the base that now covers them, and that base is notified.
export async function rerouteUnassignedIncidents(db,actorId) {
  const { chooseAssignment } = await import("./incidentGeometry.js");
  let moved=0;
  for(const [kind,table] of [["medical","emergency_reports"],["security","security_alerts"]]) {
    const pending=await db.query(`SELECT id,status,target_service,latitude,longitude FROM ${table}
      WHERE status='PENDING_ASSIGNMENT' AND assigned_base_id IS NULL AND assignment_reason IN ('OUTSIDE_ZONE','INACTIVE_CENTER','AMBIGUOUS_ZONE') FOR UPDATE`);
    for(const prior of pending.rows) {
      const zones=await db.query(`SELECT z.*,eb.is_active AS base_active,eb.approval_status FROM emergency_zones z JOIN emergency_bases eb ON eb.id=z.base_id
        WHERE eb.service_type=$1 AND z.is_active=TRUE AND (z.is_test=FALSE OR $2::boolean)`,[prior.target_service,process.env.NODE_ENV==="test"]);
      const assignment=chooseAssignment(zones.rows,[Number(prior.longitude),Number(prior.latitude)]);
      if(!assignment.baseId) continue;
      await db.query(`UPDATE ${table} SET assigned_base_id=$2,assignment_reason='ZONE_MATCH',status='NEW' WHERE id=$1`,[prior.id,assignment.baseId]);
      const event=await db.query(`INSERT INTO incident_history(kind,report_id,actor_id,event,from_status,to_status,to_base_id,reason)
        VALUES($1,$2,$3,'ZONE_REROUTED','PENDING_ASSIGNMENT','NEW',$4,'Zone d’intervention configurée : affectation automatique') RETURNING id`,[kind,prior.id,actorId,assignment.baseId]);
      await enqueueIncidentNotifications(db,kind,prior.id,`ZONE_REROUTED_${event.rows[0].id}`);
      moved++;
    }
  }
  return moved;
}
