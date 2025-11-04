import { supabase } from '../../../lib/supabaseClient';

export default async function handler(req, res){
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { client_id, transporteur_id, produits } = req.body || {};
  if (!client_id || !transporteur_id || !Array.isArray(produits) || produits.length === 0) {
    return res.status(400).json({ error: 'Données manquantes' });
  }

  try{
    const { data: created, error: insertErr } = await supabase
      .from('chargements')
      .insert([{ client_id, transporteur_id }])
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    const chargementId = created.id;
    const lignes = produits.map(p=>({ chargement_id: chargementId, produit_id: p.produit_id, quantite: p.quantite }));
    const { data: prodRes, error: prodErr } = await supabase.from('chargement_produits').insert(lignes);
    if (prodErr){
      // rollback: delete chargement
      await supabase.from('chargements').delete().eq('id', chargementId);
      throw prodErr;
    }

    return res.status(201).json({ id: chargementId });
  }catch(err){
    console.error('create chargement error', err);
    return res.status(500).json({ error: err.message || String(err) });
  }
}
