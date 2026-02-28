import Header from "../components/Header";
import Front from "../components/Front";
import StaticService from "../components/StaticService";
import AddServiceModal from "../components/AddServiceModal";
import HeroSlider from "../components/HeroSlider";
import { useState, useEffect } from "react";
import { authFetch, getInitiales } from "../utils";
import { useAuth } from "../context/AuthContext";

function ServicesPage() {
    const { user, logout } = useAuth();
    const [services, setServices] = useState([]);
    const [addServiceModal, setAddServiceModal] = useState(false);
    const [serviceToEdit, setServiceToEdit] = useState(null);

    useEffect(() => {
        authFetch('http://localhost:5000/api/services')
            .then(res => {
                if(!res) return;
                return res.json();
            })
            .then(data => setServices(data))
            .catch(err => console.error('Erreur de chargement:', err));
    }, []);

    const ajouterService = async (service) => {
        try{
            const res = await authFetch("http://localhost:5000/api/services", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(service),
            }, logout);
            if(!res){
                alert("Action non autorisée ou session expirée. Veuillez vous reconnecter.");
                return;
            }
            const newService = await res.json();
            if(!res.ok){
                alert(newService.message || "Erreur lors de la création d'un nouveau service");
                return;
            }
            setServices((prev) => [...prev, { ...newService, id: newService?._id }]);

            const success = document.createElement("div");
            success.className = "fixed top-4 right-4 bg-green-100 text-green-800 px-6 py-3 rounded-lg shadow-lg";
            success.innerText = `Service "${newService?.name || ' inconnu'}" ajouté avec succès`;
            document.body.appendChild(success);
            setTimeout(() => success.remove(), 3000);
            
            setAddServiceModal(false);
        } catch(error) {
            console.error("Erreur lors de l'ajout du service:", error);
        }
    };

    const supprimerService = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce service ?")) {
            return;
        }

        try {
            const res = await authFetch(`http://localhost:5000/api/services/${id}`, {
                method: "DELETE"
            }, logout);
            
            if (!res) {
                alert("Action non autorisée ou session expirée. Veuillez vous reconnecter.");
                return;
            }
            
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Erreur lors de la suppression du service");
            }
            
            setServices(prev => prev.filter(service => service._id !== id));
            
            const success = document.createElement("div");
            success.className = "fixed top-4 right-4 bg-green-100 text-green-800 px-6 py-3 rounded-lg shadow-lg";
            success.innerText = "Service supprimé avec succès";
            document.body.appendChild(success);
            setTimeout(() => success.remove(), 3000);
        } catch (error) {
            console.error("Erreur lors de la suppression du service:", error);
            alert("Erreur lors de la suppression du service: " + error.message);
        }
    };

    const modifierService = async (updatedService) => {
        try {
            const res = await authFetch(`http://localhost:5000/api/services/${updatedService._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedService),
            }, logout);
            
            if (!res) {
                alert("Action non autorisée ou session expirée. Veuillez vous reconnecter.");
                return;
            }
            
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Erreur lors de la mise à jour du service");
            }
            
            const updatedServiceData = await res.json();
            setServices(prev => prev.map(service => 
                service._id === updatedServiceData._id ? updatedServiceData : service
            ));
            
            setServiceToEdit(null);
            
            const success = document.createElement("div");
            success.className = "fixed top-4 right-4 bg-green-100 text-green-800 px-6 py-3 rounded-lg shadow-lg";
            success.innerText = `Service "${updatedServiceData?.name || ' inconnu'}" mis à jour avec succès`;
            document.body.appendChild(success);
            setTimeout(() => success.remove(), 3000);
        } catch (error) {
            console.error("Erreur lors de la mise à jour du service:", error);
            alert("Erreur lors de la mise à jour du service: " + error.message);
        }
    };

    const slides = [
        { title: 'Nos Services', subtitle: "Découvrez notre catalogue complet de services professionnels." },
        { title: 'Design & Création', subtitle: 'Graphisme, 3D, animation et plus — qualité garantie.' },
        { title: 'Impression & Livraison', subtitle: "Solutions d'impression rapides et fiables pour vos besoins." }
    ];

    return (
        <>
            <Header onglet="Services" icon={getInitiales(user.name)}>
                <div className="px-4 sm:px-6 py-6 bg-white min-h-screen">
                    <div className="w-full mx-auto">
                        <Front 
                            title="Gestion des Services"
                            description="Gérez vos services en toute autonomie et collaborez avec vos équipes plus facilement"
                            buttonText="Ajouter Service"
                            direction=""
                            onOpenModal={() => setAddServiceModal(true)}
                            className="h-80"
                            buttonIcon="ri-service-line"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {services.map((service, index) => (
                                <StaticService
                                    key={service._id || index}
                                    id={service._id}
                                    icon={service.icon}
                                    name={service.name}
                                    description={service.description}
                                    price={service.price}
                                    category={service.category}
                                    onEdit={() => setServiceToEdit(service)}
                                    onDelete={() => supprimerService(service._id)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </Header>

            {addServiceModal && (
                <AddServiceModal 
                    onSubmit={ajouterService}
                    onClose={() => setAddServiceModal(false)}
                />
            )}

            {serviceToEdit && (
                <AddServiceModal
                    initialData={serviceToEdit}
                    onSubmit={modifierService}
                    onClose={() => setServiceToEdit(null)}
                />
            )}
        </>
    );
}

export default ServicesPage;