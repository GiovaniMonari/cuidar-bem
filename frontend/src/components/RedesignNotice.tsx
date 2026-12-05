'use client';
import { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
export function RedesignNotice(){
 const [visible,setVisible]=useState(true);
 if(!visible)return null;
 return <aside className="redesign-notice" role="status"><div><Sparkles size={17}/><span><strong>O CuidarBem está de cara nova.</strong> Uma experiência renovada para conectar famílias e cuidadores.</span></div><button type="button" aria-label="Fechar aviso" onClick={()=>setVisible(false)}><X size={18}/></button></aside>;
}
