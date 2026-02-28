const express = require('express');
const NextIdRouter = express.Router();
const getCurrentSequence = require('../utils/getCurrentSequence.js');


NextIdRouter.get('/:type', async (req, res) => {
  const { type } = req.params;

  const allowedTypes = ['factureId', 'devisId', 'commandeId'];

  const sequenceKey = type === 'facture' ? 'factureId'
                    : type === 'devis' ? 'devisId'
                    : type === 'commande' ? 'commandeId'
                    : null;

  if (!allowedTypes.includes(sequenceKey)) {
    return res.status(400).json({ message: 'Type de séquence invalide.' });
  }

  try {
    const currentSequence = await getCurrentSequence(sequenceKey);
    res.json({ [sequenceKey]: currentSequence });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = NextIdRouter;