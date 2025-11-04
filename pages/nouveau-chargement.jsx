import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';

export default function NouveauChargement(){
  const router = useRouter();
  const [clients, setClients] = useState([]);
  const [transports, setTransports] = useState([]);
  const [produits, setProduits] = useState([]);
  const [clientId, setClientId] = useState('');
  const [transporteurId, setTransporteurId] = useState('');
  
  const [lines, setLines] = useState([{ produit_id: '', quantite: 1 }]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(()=>{
    async function load(){
      const [{ data: clientsData }, { data: transportsData }, { data: produitsData }] = await Promise.all([
        supabase.from('clients').select('*').order('nom', {ascending:true}),
        supabase.from('transports').select('*').order('nom', {ascending:true}),
        supabase.from('produits').select('*').order('nom', {ascending:true}),
      ]);
      setClients(clientsData || []);
      setTransports(transportsData || []);
      setProduits(produitsData || []);
      if (clientsData && clientsData[0]) setClientId(clientsData[0].id);
      if (transportsData && transportsData[0]) setTransporteurId(transportsData[0].id);
    }
    load();
  },[]);

  function updateLine(idx, field, value){
    setLines(prev => prev.map((l,i)=> i===idx ? {...l, [field]: value} : l));
  }
  function addLine(){ setLines(prev => [...prev, { produit_id: '', quantite: 1 }]); }
  function removeLine(idx){ setLines(prev => prev.filter((_,i)=>i!==idx)); }

  async function handleSubmit(e){
    e.preventDefault();
    setMessage(null);
    if (!clientId) return setMessage({ type: 'error', text: 'Sélectionnez un client.' });
    if (!transporteurId) return setMessage({ type: 'error', text: 'Sélectionnez un transporteur.' });
    const validLines = lines.filter(l=>l.produit_id && l.quantite>0);
    if (validLines.length === 0) return setMessage({ type: 'error', text: 'Ajoutez au moins un produit.' });

    setLoading(true);
    try{
      const res = await fetch('/api/chargements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ client_id: clientId, transporteur_id: transporteurId, produits: validLines }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Erreur serveur');
  setMessage({ type: 'success', text: 'Chargement créé.' });
  // redirect to list page
  router.push('/chargements');
    }catch(err){
      setMessage({ type: 'error', text: err.message });
    }finally{ setLoading(false); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Nouveau chargement</h2>
        <Link href="/chargements" className="underline">Retour</Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Client</label>
          <select value={clientId} onChange={e=>setClientId(e.target.value)} className="mt-1 border rounded w-full p-2">
            <option value="">-- sélectionnez --</option>
            {clients.map(c=> <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Transporteur</label>
          <select value={transporteurId} onChange={e=>setTransporteurId(e.target.value)} className="mt-1 border rounded w-full p-2">
            <option value="">-- sélectionnez --</option>
            {transports.map(t=> <option key={t.id} value={t.id}>{t.nom}</option>)}
          </select>
        </div>

        

        <div>
          <label className="block text-sm font-medium mb-2">Produits</label>
          <div className="space-y-2">
            {lines.map((line, idx)=> (
              <div key={idx} className="flex gap-2">
                <select className="flex-1 border rounded p-2" value={line.produit_id} onChange={e=>updateLine(idx,'produit_id', e.target.value)}>
                  <option value="">-- produit --</option>
                  {produits.map(p=> <option key={p.id} value={p.id}>{p.nom} {p.reference ? `(${p.reference})` : ''}</option>)}
                </select>
                <input type="number" className="w-24 border rounded p-2" min={1} value={line.quantite} onChange={e=>updateLine(idx,'quantite', Number(e.target.value||0))} />
                <button type="button" onClick={()=>removeLine(idx)} className="px-3 bg-red-500 text-white rounded">Suppr</button>
              </div>
            ))}
          </div>
          <div className="mt-2">
            <button type="button" onClick={addLine} className="px-3 py-1 bg-blue-600 text-white rounded">Ajouter une ligne</button>
          </div>
        </div>

        {message && (
          <div className={`p-2 rounded ${message.type==='error' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{message.text}</div>
        )}

        <div>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded">{loading? 'En cours…' : 'Enregistrer'}</button>
        </div>
      </form>
    </div>
  );
}
