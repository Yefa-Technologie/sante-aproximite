"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Pencil, Trash2, Plus, Users, Activity, Lock } from "lucide-react";
const ServiceCoverageMap = dynamic(() => import("./ServiceCoverageMap"), {ssr:false, loading:()=> <p>Chargement de la carte…</p>});
const BaseLocationPicker = dynamic(() => import("./BaseLocationPicker"), {ssr:false, loading:()=> <p className="col-span-full">Chargement de la carte de positionnement…</p>});
import {baseMapColor} from "@/lib/base-map-color";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
export const SERVICE_ROLES=["SAMU","SAPEUR_POMPIER","POLICE","GENDARMERIE","PROTECTION_CIVILE"];
export type ServiceBase={id:string;name:string;serviceType:string;address:string;city:string;latitude:number;longitude:number;radiusKm:number;isActive:boolean;interventionCount?:number;accountCount?:number};
const SERVICE_STYLE:Record<string,string>={SAMU:"bg-rose-50 text-rose-700 ring-rose-200",SAPEUR_POMPIER:"bg-orange-50 text-orange-700 ring-orange-200",POLICE:"bg-blue-50 text-blue-700 ring-blue-200",GENDARMERIE:"bg-indigo-50 text-indigo-700 ring-indigo-200",PROTECTION_CIVILE:"bg-amber-50 text-amber-700 ring-amber-200"};
const serviceLabel=(s:string)=>s.replaceAll("_"," ");
const empty={name:"",serviceType:"SAMU",address:"",city:"",latitude:"",longitude:"",radiusKm:"20",isActive:true};
// The service may change, and the base may be deleted, only while no incident ever reached it.
const isUnused=(b?:ServiceBase)=>!!b&&!b.interventionCount;
export function ServiceBasesTab({token}:{token:string}) {
  const [bases,setBases]=useState<ServiceBase[]>([]),[form,setForm]=useState(empty),[editing,setEditing]=useState("");
  const [error,setError]=useState(""),[success,setSuccess]=useState(""),[busy,setBusy]=useState(false);
  const [formOpen,setFormOpen]=useState(false),[confirmDelete,setConfirmDelete]=useState("");
  const formRef=useRef<HTMLFormElement>(null);
  const editedBase=bases.find(b=>b.id===editing);
  const serviceLocked=!!editing&&(!isUnused(editedBase)||!!editedBase?.accountCount);
  useEffect(()=>{if(formOpen){formRef.current?.scrollIntoView({behavior:"smooth",block:"start"});formRef.current?.querySelector<HTMLInputElement>("input")?.focus({preventScroll:true});}},[formOpen,editing]);
  function createBase(){setEditing("");setForm(empty);setError("");setSuccess("");setFormOpen(true);if(formOpen){formRef.current?.scrollIntoView({behavior:"smooth",block:"start"});formRef.current?.querySelector<HTMLInputElement>("input")?.focus({preventScroll:true});}}
  async function load(){try{setBases(await apiFetch<ServiceBase[]>("/service-bases",{token}));}catch(e){setError(e instanceof Error?e.message:"Chargement impossible");}}
  useEffect(()=>{void load();},[token]);
  async function submit(e:React.FormEvent){
    e.preventDefault();setError("");setSuccess("");if(!valid){setError("Choisissez une ville ou placez le point de la base sur la carte avant d’enregistrer.");return;}setBusy(true);
    try{
      await apiFetch(`/service-bases${editing?`/${editing}`:""}`,{token,method:editing?"PUT":"POST",body:{...form,latitude:Number(form.latitude),longitude:Number(form.longitude),radiusKm:Number(form.radiusKm)}});
      setSuccess(editing?"Base mise à jour.":"Base créée. Vous pouvez maintenant y affecter des comptes du même service.");
      setEditing("");setForm(empty);setFormOpen(false);await load();
    }catch(e){setError(e instanceof Error?e.message:"Enregistrement impossible");}finally{setBusy(false);}
  }
  async function remove(b:ServiceBase){
    setError("");setSuccess("");setBusy(true);
    try{await apiFetch(`/service-bases/${b.id}`,{token,method:"DELETE"});setSuccess(`Base « ${b.name} » supprimée.`);if(editing===b.id){setEditing("");setFormOpen(false);}await load();}
    catch(e){setError(e instanceof Error?e.message:"Suppression impossible");}finally{setBusy(false);setConfirmDelete("");}
  }
  function edit(b:ServiceBase){setEditing(b.id);setForm({name:b.name,serviceType:b.serviceType,address:b.address,city:b.city,latitude:String(b.latitude),longitude:String(b.longitude),radiusKm:String(b.radiusKm),isActive:b.isActive});setError("");setSuccess("");setConfirmDelete("");setFormOpen(true);}
  function locate(){
    setError("");
    if(!navigator.geolocation){setError("Géolocalisation indisponible : choisissez une ville ou placez le point sur la carte.");return;}
    navigator.geolocation.getCurrentPosition(p=>setForm(f=>({...f,latitude:String(p.coords.latitude),longitude:String(p.coords.longitude)})),()=>setError("Position inaccessible. Choisissez une ville ou placez le point sur la carte."),{enableHighAccuracy:true,timeout:15000});
  }
  const lat=Number(form.latitude),lon=Number(form.longitude),valid=form.latitude!==""&&form.longitude!==""&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
  return <div className="flex flex-col gap-4">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="text-lg font-bold text-slate-900">Bases de secours</h2>
        <p className="max-w-2xl text-xs text-slate-500">Créez et géolocalisez les bases SAMU, sapeurs-pompiers et sécurité, puis affectez-y les comptes dans l’onglet Utilisateurs. Une base sans intervention peut changer de service ou être supprimée.</p></div>
      <Button type="button" disabled={busy} aria-expanded={formOpen} aria-controls="service-base-form" onClick={createBase}><Plus className="h-4 w-4"/>Nouvelle base</Button>
    </div>
    <ServiceCoverageMap bases={bases} token={token}/>
    {formOpen?<form id="service-base-form" ref={formRef} onSubmit={submit} className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:grid-cols-2">
      <h3 className="col-span-full text-base font-bold">{editing?"Modifier la base":"Nouvelle base"}</h3>
      <label className="text-xs font-semibold text-slate-600">Service
        <Select disabled={serviceLocked} value={form.serviceType} onChange={e=>setForm(f=>({...f,serviceType:e.target.value}))}>{SERVICE_ROLES.map(r=><option key={r} value={r}>{serviceLabel(r)}</option>)}</Select>
        {serviceLocked?<span className="mt-1 flex items-center gap-1 text-[11px] font-normal text-slate-500"><Lock className="h-3 w-3"/>{editedBase?.interventionCount?"Service verrouillé : la base a déjà effectué des interventions.":"Réaffectez d’abord les comptes rattachés pour changer le service."}</span>:null}
      </label>
      <label className="text-xs font-semibold text-slate-600">Nom de la base<Input required value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></label>
      <label className="text-xs font-semibold text-slate-600">Adresse<Input required value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))}/></label>
      <BaseLocationPicker city={form.city} latitude={form.latitude} longitude={form.longitude} disabled={busy} onCityChange={city=>setForm(f=>({...f,city}))} onPositionChange={p=>setForm(f=>({...f,latitude:String(p.latitude),longitude:String(p.longitude)}))}/>
      <label className="text-xs font-semibold text-slate-600">Latitude GPS<Input required type="number" step="any" min="-90" max="90" value={form.latitude} onChange={e=>setForm(f=>({...f,latitude:e.target.value}))}/></label>
      <label className="text-xs font-semibold text-slate-600">Longitude GPS<Input required type="number" step="any" min="-180" max="180" value={form.longitude} onChange={e=>setForm(f=>({...f,longitude:e.target.value}))}/></label>
      <label className="flex items-center gap-2 text-xs font-semibold text-slate-600"><input type="checkbox" className="accent-blue-600" checked={form.isActive} onChange={e=>setForm(f=>({...f,isActive:e.target.checked}))}/>Base active</label>
      <div className="col-span-full flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant="outline" onClick={locate}><MapPin className="h-3.5 w-3.5"/>Ma position actuelle</Button><span className="text-[11px] text-slate-500">Uniquement si vous êtes sur le site de la base.</span></div>
      <div className="col-span-full flex gap-2"><Button disabled={busy||!valid}>{busy?"Enregistrement…":editing?"Enregistrer":"Créer la base"}</Button><Button type="button" variant="outline" disabled={busy} onClick={()=>{setEditing("");setForm(empty);setFormOpen(false);}}>Annuler</Button></div>
    </form>:null}
    {error?<Alert variant="error">{error}</Alert>:null}{success?<Alert variant="success">{success}</Alert>:null}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{bases.map(b=>{
      const unused=isUnused(b),deletable=unused&&!b.accountCount;
      return <div key={b.id} className={`group flex flex-col gap-2.5 rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${editing===b.id?"border-blue-400 ring-2 ring-blue-100":"border-slate-200/80"}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0"><p className="flex items-center gap-1.5 truncate text-sm font-bold text-slate-900"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{background:baseMapColor(b.id)}}/>{b.name}</p>
            <p className="truncate text-[11px] text-slate-500">{b.city} · {b.address}</p></div>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${SERVICE_STYLE[b.serviceType]||"bg-slate-50 text-slate-600 ring-slate-200"}`}>{serviceLabel(b.serviceType)}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span className={`rounded-full px-2 py-0.5 font-semibold ${b.isActive?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{b.isActive?"● Active":"○ Inactive"}</span>
          <span className="flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-slate-600"><Activity className="h-3 w-3"/>{b.interventionCount?`${b.interventionCount} intervention(s)`:"Aucune intervention"}</span>
          <span className="flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-slate-600"><Users className="h-3 w-3"/>{b.accountCount||0} compte(s)</span>
        </div>
        <p className="font-mono text-[10px] text-slate-400">GPS {b.latitude.toFixed(5)}, {b.longitude.toFixed(5)}</p>
        {confirmDelete===b.id
          ?<div className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-2 text-xs text-red-700"><span className="flex-1">Supprimer définitivement cette base ?</span><Button type="button" size="sm" variant="danger" disabled={busy} onClick={()=>remove(b)}>Confirmer</Button><Button type="button" size="sm" variant="outline" disabled={busy} onClick={()=>setConfirmDelete("")}>Annuler</Button></div>
          :<div className="mt-auto flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={()=>edit(b)}><Pencil className="h-3.5 w-3.5"/>Modifier</Button>
            <Button type="button" size="sm" variant="danger" disabled={busy||!deletable} title={deletable?"Supprimer la base":!unused?"Impossible : la base a déjà effectué des interventions (vous pouvez la désactiver).":"Réaffectez d’abord les comptes rattachés à cette base."} onClick={()=>{setConfirmDelete(b.id);setError("");setSuccess("");}}><Trash2 className="h-3.5 w-3.5"/>Supprimer</Button>
          </div>}
      </div>;})}</div>
    {!bases.length&&!error?<p className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 text-center text-sm text-slate-500">Aucune base créée pour l’instant.</p>:null}
  </div>;
}
