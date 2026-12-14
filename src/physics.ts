import R from '@dimforge/rapier3d-compat'
import { V } from './art'
export async function physics() {
  await R.init()
  const world = new R.World({ x: 0, y: 0, z: 0 })
  const ctrl = world.createCharacterController(0.012)
  ctrl.setSlideEnabled(true)
  function block(x: number, z: number, w: number, d: number, h = 6, angle = 0) {
    return world.createCollider(
      R.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
        .setTranslation(x, h / 2 - 0.2, z)
        .setRotation(rot(angle)),
    )
  }
  function rot(a: number) {
    return { x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) }
  }
  const foot = world.createCollider(R.ColliderDesc.ball(0.31).setSensor(true)),
    car = world.createCollider(R.ColliderDesc.cuboid(0.9, 0.55, 2.13).setSensor(true))
  function move(p: InstanceType<typeof V>, dx: number, dz: number, drive: boolean, a: number) {
    const c = drive ? car : foot
    c.setTranslation({ x: p.x, y: Math.max(0.5, p.y + 0.74), z: p.z })
    if (drive) c.setRotation(rot(a))
    world.step()
    ctrl.computeColliderMovement(c, { x: dx, y: 0, z: dz }, R.QueryFilterFlags.EXCLUDE_SENSORS)
    const m = ctrl.computedMovement()
    p.x += m.x
    p.z += m.z
    return Math.hypot(m.x - dx, m.z - dz)
  }
  function clip(origin: InstanceType<typeof V>, offset: InstanceType<typeof V>) {
    const hit = world.castRay(
      new R.Ray(origin, offset.clone().normalize()),
      offset.length(),
      true,
      R.QueryFilterFlags.EXCLUDE_SENSORS,
    )
    if (hit) offset.setLength(Math.max(0.12, hit.timeOfImpact - 0.24))
  }
  return { block, move, clip, world, rot }
}
export type Physics = Awaited<ReturnType<typeof physics>>
