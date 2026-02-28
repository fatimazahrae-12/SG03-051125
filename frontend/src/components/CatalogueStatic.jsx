import { useState } from "react";

function CatalogueStatic({ name, packs }) {
  const [expandedPack, setExpandedPack] = useState(null);
  const [showCalculator, setShowCalculator] = useState(false);
  const [weeks, setWeeks] = useState(1);
  const [level, setLevel] = useState("basique");
  const [total, setTotal] = useState(0);

  const handleTogglePack = (index) => {
    setExpandedPack(expandedPack === index ? null : index);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-primary/10">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-navy text-lg">{name}</h3>
      </div>

      {packs.map((pack, index) => (
        <div key={index} className="mb-3 border-t pt-2">
          <div className="flex justify-between items-center cursor-pointer" onClick={() => handleTogglePack(index)}>
            <span className="font-medium">{pack.title}</span>
            <button>{expandedPack === index ? "^" : "v"}</button>
          </div>
          {expandedPack === index && (
            <ul className="text-sm mt-1 ml-4 list-disc">
              {pack.details.map((detail, i) => (
                <li key={i}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      ))}

  
    </div>
  );
}

export default CatalogueStatic;
