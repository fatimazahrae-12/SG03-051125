// routes/tousCatalogueRoutes.js
const express = require("express");
const router = express.Router();

const Impression = require("../models/impression");
const MarketingDigital = require("../models/marketingDigital");
const DesignGraphique = require("../models/DesignGraphique");
const Design3D = require("../models/Design3DService");
const VideoAnimation = require("../models/videoAnimation");
const DevWeb = require("../models/Service");
const GenericServices = require("../models/services");
const Pack = require("../models/Pack");

router.get("/", async (req, res) => {
  try {
    const catalogues = [];

    // Impression - keep items with their packs (do not flatten)
    const impression = await Impression.find();
    if (impression.length) {
      const services = impression;
      catalogues.push({ id: "impression", name: "Impression", services });
    }

    // Marketing Digital - flat structure
    const marketing = await MarketingDigital.find();
    if (marketing.length) catalogues.push({ id: "marketing", name: "Marketing Digital", services: marketing });

    // Design Graphique - flat structure
    const designGraph = await DesignGraphique.find();
    if (designGraph.length) catalogues.push({ id: "designGraph", name: "Design Graphique", services: designGraph });

    // Design 3D - flat structure
    const design3D = await Design3D.find();
    if (design3D.length) catalogues.push({ id: "design3D", name: "Modélisation 3D", services: design3D });

    // Vidéo & Animation - keep items with their packs (do not flatten)
    const videoAnim = await VideoAnimation.find();
    if (videoAnim.length) {
      const services = videoAnim;
      catalogues.push({ id: "videoAnim", name: "Vidéo & Animation", services });
    }

    // Dev Web - flat structure
    const devWeb = await DevWeb.find();
    if (devWeb.length) catalogues.push({ id: "devWeb", name: "Développement Web", services: devWeb });

    // Merge generic services by category (skip unwanted categories)
    const generics = await GenericServices.find();
    const skipCategories = ['Développement', 'Autre']; // Categories to skip
    console.log('\n========== GENERIC SERVICES DEBUG ==========');
    console.log('Generic services count:', generics ? generics.length : 0);
    if (generics && generics.length) {
      generics.forEach((svc, idx) => {
        console.log(`Generic Service ${idx + 1}: name="${svc.name}", category="${svc.category || 'NONE'}"`);
        const catName = svc.category || "Autre";
        
        // Skip unwanted categories
        if (skipCategories.includes(catName)) {
          console.log(`  -> SKIPPED category: "${catName}"`);
          return;
        }
        
        let cat = catalogues.find((c) => c.name === catName);
        if (cat) {
          cat.services.push(svc);
        } else {
          const id = (catName || "autre").toLowerCase().replace(/[^a-z0-9]+/g, "");
          catalogues.push({ id, name: catName, services: [svc] });
          console.log(`  -> Created NEW category: "${catName}"`);
        }
      });
    }
    console.log('========== END GENERIC SERVICES DEBUG ==========\n');

    // Packs - add as a separate category AFTER generic services to avoid conflicts
    const packs = await Pack.find();
    if (packs.length) {
      // Transform packs to match service format for compatibility
      const packServices = packs.map(pack => ({
        _id: pack._id,
        id: pack._id.toString(),
        name: pack.name,
        description: pack.description,
        price: pack.basePrice,
        basePrice: pack.basePrice,
        category: 'Packs',
        isPack: true,
        subServices: pack.services || [],
        createdAt: pack.createdAt,
        updatedAt: pack.updatedAt
      }));
      catalogues.push({ id: "packs", name: "Packs", services: packServices });
    }

    res.json(catalogues);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur: " + err.message });
  }
});

module.exports = router;
