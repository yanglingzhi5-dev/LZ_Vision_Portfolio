// Validate the actual shipping files. The browser needs no texture images.
import {readFile,readdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {join} from 'node:path'
const names=['cinema','fisher','folio','guesthouse','storyboard','valley']
const dir='static/models'
const paths=names.map(x=>x+'.glb').sort()
assert.deepEqual((await readdir(dir)).sort(),paths)
const models=[]
for(const path of paths){
  const b=await readFile(join(dir,path))
  assert.equal(b.toString('ascii',0,4),'glTF')
  assert.equal(b.readUInt32LE(4),2)
  assert.equal(b.readUInt32LE(8),b.length)
  assert.equal(b.toString('ascii',16,20),'JSON')
  const doc=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString())
  for(const field of ['images','textures','samplers']){
    assert(!doc[field]?.length,path+' has '+field)
  }
  assert(doc.buffers.every(x=>!x.uri),path+' has an external buffer')
  let triangles=0
  for(const mesh of doc.meshes)for(const p of mesh.primitives){
    assert.equal(p.mode??4,4)
    const channels=Object.keys(p.attributes)
    for(const attr of ['NORMAL','POSITION','COLOR_0'])assert(channels.includes(attr),path+' is missing '+attr)
    assert(!channels.some(attr=>attr.startsWith('TEXCOORD')),path+' contains texture coordinates')
    triangles+=doc.accessors[p.indices??p.attributes.POSITION].count/3
  }
  assert(triangles>5000&&Number.isInteger(triangles))
  models.push({path,meshes:doc.meshes.length,triangles,bytes:b.length})
}
console.table(models)
const previews=names.map(o=>o+'-view.webp').sort()
assert.deepEqual((await readdir('static/img')).sort(),previews)
for(const file of previews){
  const b=await readFile(join('static/img',file))
  assert.equal(b.toString('ascii',8,12),'WEBP')
}
console.log('All six Blender exports have local geometry and vertex colours. No texture or image dependencies.')
for(const name of ['portrait','portrait-small','valley','sketch','mesh']){
  const b=await readFile('static/about/'+name+'.webp')
  assert.equal(b.toString('ascii',8,12),'WEBP')
  if(name.startsWith('portrait')&&b.toString('ascii',12,16)==='VP8X'){
    assert.equal(b[20]&12,0,'Photograph contains EXIF or XMP metadata')
  }
}
console.log('About photographs and landscape layers verified.')
