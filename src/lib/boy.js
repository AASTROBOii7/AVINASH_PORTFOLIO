// Moving the boy of components/Boy.jsx. A pose names an angle in degrees for each joint: limbs swing forward from
// hanging down, elbows and knees fold, torso and head lean forward. `hair` is how far it stands up, `hairLean` which way.

export const jointsOf = (el) => [...el.querySelectorAll('[data-joint]')].map((joint) => ({ el: joint, name: joint.dataset.joint }))

const leans = /torso|head|Knee/ // the rest turn the other way

export function poseBoy(joints, pose) {
  for (const { el, name } of joints) {
    if (name === 'hair') el.setAttribute('transform', `rotate(${pose.hairLean ?? 0}) scale(1 ${pose.hair})`)
    else el.setAttribute('transform', `rotate(${leans.test(name) ? pose[name] : -pose[name]})`)
  }
}

/** Blends two poses. */
export const between = (a, b, k) => Object.fromEntries(Object.keys(a).map((name) => [name, a[name] + (b[name] - a[name]) * k]))

const turn = ([x, y], degrees) => {
  const a = (degrees * Math.PI) / 180
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]

/** Where his hands, feet and crown are in a pose, from his hips, in widths of his sheet. */
export function tipsOf(pose) {
  const hand = (side) => {
    const shoulder = -pose[`${side}Shoulder`]
    const arm = add(turn([0, 36], shoulder), turn([0, 40], shoulder - pose[`${side}Elbow`]))
    return turn(add([-1, -71], arm), pose.torso)
  }
  const foot = (side) => {
    const hip = -pose[`${side}Hip`]
    return add(turn([0, 45], hip), turn([4, 50], hip + pose[`${side}Knee`]))
  }
  const crown = turn(add([0, -92], turn([0, -60], pose.head)), pose.torso)
  return [hand('near'), hand('far'), foot('near'), foot('far'), crown].map((p) => p.map((n) => n / 400))
}
