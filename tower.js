// Orthographic model study. This reader is specific to the two meshes in tower.glb.
// The band uses a uniform scale and an X rotation. Both meshes use packed positions and 16-bit indices.
function readTower(buffer) {
  const size = new DataView(buffer).getUint32(12, true)
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, size)))
  function attribute(index, Type, components) {
    const a = gltf.accessors[index]
    const view = gltf.bufferViews[a.bufferView]
    return new Type(buffer, 28 + size + (view.byteOffset || 0) + (a.byteOffset || 0), a.count * components)
  }
  return gltf.nodes.flatMap(node => {
    const scale = node.scale?.[0] ?? 1
    const [tx, ty, tz] = node.translation || [0,0,0]
    const angle = 2 * Math.asin(node.rotation?.[0] || 0)
    const s = Math.sin(angle), c = Math.cos(angle)
    return gltf.meshes[node.mesh].primitives.map(p => {
      const coords = attribute(p.attributes.POSITION, Float32Array, 3)
      const points = []
      for (let i = 0; i < coords.length; i += 3) {
        const x = coords[i], y = coords[i+1], z = coords[i+2]
        points.push([tx + scale*x, ty + scale*(c*y-s*z) - 2.92, tz + scale*(s*y+c*z)])
      }
      return {points, indices: attribute(p.indices, Uint16Array, 1), material:p.material}
    })
  })
}

// Render only on input. A depth buffer keeps the crenellations and band correctly occluded.
function drawTower(meshes, image, degrees, upgraded) {
  const {width:w, height:h, data} = image
  const depth = new Float32Array(w*h).fill(-Infinity)
  data.fill(0)
  const angle = degrees*Math.PI/180
  const s = Math.sin(angle), c = Math.cos(angle), scale = h/7.9
  const colors = [[78,94,119],[111,61,36],[255,168,41],[121,136,157],[203,196,179]]
  for (const {points, indices, material} of meshes) {
    if (material === 4 && !upgraded) continue
    const verts = points.map(([x,y,z]) => {
      const d = -x*c + z*s
      return [w/2 + scale*(x*s+z*c), h/2 + scale*(d*.325-y*.946), scale*(d*.946+y*.325)]
    })
    for (let i=0; i<indices.length; i+=3) {
      const [x,y,z] = verts[indices[i]]
      const [bx,by,bz] = verts[indices[i+1]], [cx,cy,cz] = verts[indices[i+2]]
      const u=bx-x, v=by-y, a=cx-x, b=cy-y
      const det=u*b-v*a
      if (Math.abs(det)<.001) continue
      const nx = (v*(cz-z)-b*(bz-z))/det, ny = (a*(bz-z)-u*(cz-z))/det
      const length = Math.hypot(nx,ny,1)
      const diffuse = Math.max(0, (.44-.56*nx-.7*ny)/length)
      const rim = Math.max(0,(nx-ny)*.7/length)
      const color = colors[material].map((base,k) => material === 2 ? base :
        base*(.51+.82*diffuse) + [95,45,19][k]*rim**3 + (material===4 ? 55*diffuse**4 : 0))
      const right=Math.min(w-1,Math.max(x,bx,cx)), bottom=Math.min(h-1,Math.max(y,by,cy))
      for (let j=Math.max(0,Math.ceil(Math.min(y,by,cy))); j<=bottom; j++) {
        for (let k=Math.max(0,Math.ceil(Math.min(x,bx,cx))); k<=right; k++) {
          const f=((k-x)*b-(j-y)*a)/det, g=((j-y)*u-(k-x)*v)/det
          if (f<0 || g<0 || f+g>1) continue
          const d=z+f*(bz-z)+g*(cz-z), pixel=j*w+k
          if (d<=depth[pixel]) continue
          depth[pixel]=d
          const at=pixel*4
          data[at]=color[0]
          data[at+1]=color[1]
          data[at+2]=color[2]
          data[at+3]=255
        }
      }
    }
  }
}

async function showTower(viewer) {
  const canvas = viewer.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const res = await fetch('images/tower.glb')
  if (!res.ok) return
  const meshes = readTower(await res.arrayBuffer())
  const image = ctx.createImageData(canvas.width,canvas.height)
  const rotation = viewer.querySelector('[type=range]')
  const upgrade = viewer.querySelector('[type=checkbox]')
  const render = () => {
    drawTower(meshes,image,Number(rotation.value),upgrade.checked)
    ctx.putImageData(image,0,0)
  }
  rotation.addEventListener('input',render)
  upgrade.addEventListener('change',render)
  let start, original
  canvas.addEventListener('pointerdown', e => {
    start = e.clientX
    original = Number(rotation.value)
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    rotation.value = ((original+(e.clientX-start)*360/canvas.clientWidth)%360+360)%360
    render()
  })
  render()
  viewer.querySelector('img').hidden = true
  canvas.hidden = false
  viewer.querySelector('.settings').hidden = false
}

const study = document.querySelector('[data-model]')
if (study) showTower(study).catch(() => { /* Keep the pre-rendered view on unsupported devices. */ })