import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';

export default function Chargements(){
  const [chargements, setChargements] = useState([]);
  const [clientsMap, setClientsMap] = useState({});
  const [transportsMap, setTransportsMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    let mounted = true;
    async function load(){
      setLoading(true);
      // Récupérer les chargements avec les produits associés
      const chargementsPromise = supabase
        .from('chargements')
        .select('*, chargement_produits(quantite, produits(id, nom, reference, stock))')
        .order('created_at', {ascending:false});

      const clientsPromise = supabase.from('clients').select('*').order('nom', {ascending:true});
      const transportsPromise = supabase.from('transports').select('*').order('nom', {ascending:true});

      const [{ data: chargementsData }, { data: clients }, { data: transports }] = await Promise.all([
        chargementsPromise,
        clientsPromise,
        transportsPromise,
      ]);

      const clientsById = {};
      (clients || []).forEach(c => clientsById[c.id] = c);
      const transportsById = {};
      (transports || []).forEach(t => transportsById[t.id] = t);

      if (!mounted) return;
      setChargements(chargementsData || []);
      setClientsMap(clientsById);
      setTransportsMap(transportsById);
      setLoading(false);
    }
    load();
    return ()=>{ mounted = false };
  },[]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <header className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Liste des chargements</h1>
          <p className="text-sm text-gray-500 mt-1">Consultez les chargements récents et leurs produits associés.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/nouveau-chargement" className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded shadow">➕ Nouveau chargement</Link>
        </div>
      </header>

      {loading ? (
        <div className="text-gray-600">Chargement…</div>
      ) : chargements.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-3xl">📦</div>
          <div className="mt-3">Aucun chargement pour l'instant.</div>
        </div>
      ) : (
        <div className="grid gap-4">
          {chargements.map(ch => (
            <article key={ch.id} className="bg-white border rounded-lg shadow-sm p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-gray-400">{new Date(ch.created_at).toLocaleString()}</div>
                  <div className="mt-1 text-lg font-semibold">{clientsMap[ch.client_id]?.nom || 'Client inconnu'}</div>
                  <div className="text-sm text-gray-600">Transporteur: {transportsMap[ch.transporteur_id]?.nom || '—'}</div>
                </div>
                <div className="text-sm text-gray-500 text-right">
                  <div className="font-mono text-xs">ID</div>
                  <div className="mt-1 break-words">{ch.id}</div>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-sm font-medium mb-2">Liste des produits</div>
                {(!ch.chargement_produits || ch.chargement_produits.length === 0) ? (
                  <div className="text-gray-600 text-sm">Aucun produit</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm table-auto border-collapse">
                      <thead>
                        <tr className="text-left text-xs text-gray-500">
                          <th className="pb-2">Produit</th>
                          <th className="pb-2">Référence</th>
                          <th className="pb-2">Quantité</th>
                          <th className="pb-2">Stock</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ch.chargement_produits.map((lp) => (
                          <tr key={lp.produit_id} className="border-t">
                            <td className="py-2">{lp.produits?.nom || lp.produit_id}</td>
                            <td className="py-2 text-gray-600">{lp.produits?.reference || '—'}</td>
                            <td className="py-2">{lp.quantite}</td>
                            <td className="py-2 text-gray-600">{lp.produits?.stock ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
