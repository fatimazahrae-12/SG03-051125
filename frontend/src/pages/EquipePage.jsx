import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import Front from '../components/Front.jsx';
import Membre from '../components/Membre.jsx';
import AddMemberModal from '../components/AddMemberModal.jsx';
import AddAdminModal from '../components/AddAdminModal.jsx';
import ConfirmationModal from '../components/Confirmation.jsx';
import SuccessModal from '../components/SuccessModal.jsx';
import { getInitiales, authFetch } from '../utils';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

function EquipePage() {
    const [membres, setMembres] = useState([]);
    const [ admins, setAdmins ]= useState([]);
    const [taskCounts, setTaskCounts] = useState({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [memberToEdit, setMemberToEdit] = useState(null);
    const [openAdminModal, setOpenAdminModal]= useState(false);
    const [adminToEdit, setAdminToEdit] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [deleteType, setDeleteType] = useState(''); // 'membre' or 'admin'
    const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
    const [showAddSuccess, setShowAddSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const {logout, user, login} = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch members
                const membresRes = await authFetch('http://localhost:5000/api/membres', {}, logout);
                if (membresRes) {
                    const membresData = await membresRes.json();
                    setMembres(membresData);
                }
                
                // Fetch task counts per member
                const taskCountsRes = await authFetch('http://localhost:5000/api/assignations/tasks-by-member', {}, logout);
                if (taskCountsRes) {
                    const taskCountsData = await taskCountsRes.json();
                    setTaskCounts(taskCountsData);
                }
            } catch (err) {
                console.error('Erreur de chargement:', err);
            }
        };
        
        fetchData();
    }, [logout]);

    const ajouterMembre = async (membre) => {
        try {
            const res = await authFetch("http://localhost:5000/api/membres", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(membre),
            },logout);
            if(!res) return;
            const newMembre = await res.json();
            if(!res.ok) {
                alert(newMembre.message || "Erreur lors de la création du membre.");
                return;
            }
            setMembres((prev) => [...prev, newMembre]);

            setSuccessMessage(`Membre "${newMembre?.name || ' inconnu'}" ajouté avec succès`);
            setShowAddSuccess(true);

        }
        catch (error) {
            alert("Erreur : "+ error.message);
        }
    };

    const modifierMembre = async (membre) => {
        try{
            const res = await authFetch(`http://localhost:5000/api/membres/${membre.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(membre),
            },logout);
            if(!res) return;
            const modifie = await res.json();
            if (!res.ok) {
                alert(modifie.message || "Erreur lors de la modification du membre.");
                return;
            }
            setMembres((prev) => prev.map((m) => (m._id === modifie._id ? modifie : m)));

            setSuccessMessage(`Membre "${modifie?.name || ' inconnu'}" modifié avec succès`);
            setShowAddSuccess(true);

        }
        catch (error) {
            alert("Erreur : "+ error.message);
        }
    };

    const supprimerMembre = async (id) => {
        const membre = membres.find((m) => m._id === id);
        setItemToDelete({id, name: membre?.name});
        setDeleteType('membre');
        setShowDeleteConfirm(true);
    };
        
    const confirmDeleteMembre = async () => {
        if (!itemToDelete) return;
        try{
            const response = await authFetch(`http://localhost:5000/api/membres/${itemToDelete.id}`, { method: "DELETE" },logout);
            if(!response) return;
            const result = await response.json();
            if (!response.ok) {
                alert(result.message || "Erreur lors de la suppression du membre.");
                setShowDeleteConfirm(false);
                setItemToDelete(null);
                return;
            }
    
            setMembres((prev) => prev.filter((m) => m._id !== itemToDelete.id));
            setShowDeleteConfirm(false);
            setItemToDelete(null);
            setSuccessMessage(`Membre "${itemToDelete.name || 'inconnu'}" supprimé avec succès`);
            setShowDeleteSuccess(true);
        }
        catch (error) {
            alert("Erreur :" + error.message);
            setShowDeleteConfirm(false);
            setItemToDelete(null);
        }
    };

    useEffect(() => {
        authFetch('http://localhost:5000/api/admins',{},logout)
            .then(res => {
                if(!res) return;
                return res.json();})
            .then(data => setAdmins(data))
            .catch(err => console.error('Erreur de chargement:', err));
    }, []);

    const ajouterAdmin = async (admin) => {
        try {
            const res = await authFetch("http://localhost:5000/api/admin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(admin),
            },logout);
            if(!res) return;
            const newAdmin = await res.json();
            if(!res.ok) {
                alert(newAdmin.message || "Erreur lors de la création d'Admin'.");
                return;
            }
            setAdmins((prev) => [...prev, newAdmin]);

            setSuccessMessage(`Admin "${newAdmin?.name || ' inconnu'}" ajouté avec succès`);
            setShowAddSuccess(true);

        }
        catch (error) {
            alert("Erreur : "+ error.message);
        }
    };

    const modifierAdmin = async (admin) => {
        try{
            const res = await authFetch(`http://localhost:5000/api/admin/${admin.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(admin),
            },logout);
            if(!res) return;
            const { admin: modifie, token } = await res.json();
            if (!res.ok) {
                alert(modifie.message || "Erreur lors de la modification d'Admin'.");
                return;
            }
            setAdmins((prev) => prev.map((m) => (m._id === modifie._id ? modifie : m)));
            
            if (modifie._id === user?.id) {
                login(token);
            }
            
            setSuccessMessage(`Admin "${modifie?.name || ' inconnu'}" modifié avec succès`);
            setShowAddSuccess(true);

        }
        catch (error) {
            alert("Erreur : "+error.message);
        }
    };

    const supprimerAdmin = async (id) => {
        const admin = admins.find((m) => m._id === id);
        setItemToDelete({id, name: admin?.name});
        setDeleteType('admin');
        setShowDeleteConfirm(true);
    };
        
    const confirmDeleteAdmin = async () => {
        if (!itemToDelete) return;
        try{
            const response = await authFetch(`http://localhost:5000/api/admin/${itemToDelete.id}`, { method: "DELETE" },logout);
            if(!response) return;
            const result = await response.json();
            if (!response.ok) {
                alert(result.message || "Erreur lors de la suppression d'Admin'.");
                setShowDeleteConfirm(false);
                setItemToDelete(null);
                return;
            }
    
            setAdmins((prev) => prev.filter((m) => m._id !== itemToDelete.id));
    
            if (itemToDelete.id === user?.id) {
                logout();
            }
    
            setShowDeleteConfirm(false);
            setItemToDelete(null);
            setSuccessMessage(`Admin "${itemToDelete.name || 'inconnu'}" supprimé avec succès`);
            setShowDeleteSuccess(true);
        }
        catch (error) {
            alert("Erreur :" + error.message);
            setShowDeleteConfirm(false);
            setItemToDelete(null);
        }
    };
        
    const confirmDelete = () => {
        if (deleteType === 'membre') {
            confirmDeleteMembre();
        } else if (deleteType === 'admin') {
            confirmDeleteAdmin();
        }
    };
        
    const closeDeleteSuccess = () => {
        setShowDeleteSuccess(false);
    };

    return (
        <>
            {/* Main content */}
            <>
                <Header onglet="Equipe" icon={getInitiales(user.name)}>
                    <div className="px-4 sm:px-6 py-6">
                        <div className="w-full mx-auto">
                            <Front 
                                title="Membres"
                                description="Gérez les membres de votre agence"
                                buttonText="Ajouter Membre"
                                direction=""
                                onOpenModal={() => setIsModalOpen(true)}
                                extraButton={{
                                    text: "Vue d'ensemble des tâches",
                                    onClick: () => navigate('/team-tasks')
                                }}
                                className="h-80"
                                buttonIcon="ri-team-line"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
                                {membres.map((membre, index) => {
                                    const memberTaskCount = taskCounts[membre._id] || { total: 0 };
                                    return (
                                    <Membre 
                                        key={index}
                                        id={membre._id}
                                        icon={getInitiales(membre.name)}
                                        name={membre.name}
                                        job={membre.job}
                                        status={membre.status}
                                        type={membre.type}
                                        onDelete={() => supprimerMembre(membre._id)}
                                        onEdit={()=>{setMemberToEdit(membre)}}
                                        onViewTasks={() => {
                                            // Navigate to the team tasks page filtered by this member
                                            navigate(`/tasks/${membre._id}`);
                                        }}
                                        taskCount={memberTaskCount}
                                    />
                                )})}
                            </div>

                            <Front 
                                title="Administrateurs"
                                description="Gérez les administrateurs de votre agence"
                                buttonText="Ajouter Admin"
                                direction=""
                                onOpenModal={()=> setOpenAdminModal(true)}
                                className="h-80"
                                buttonIcon="ri-admin-line"
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {admins.map((admin, index) => (
                                    <Membre 
                                        key={index}
                                        id={admin._id}
                                        icon={getInitiales(admin.name)}
                                        name={admin.name}
                                        job={admin.role}
                                        onDelete={() => supprimerAdmin(admin._id)}
                                        onEdit={()=>{setAdminToEdit(admin)}}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </Header>

                {isModalOpen && (
                    <AddMemberModal
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={ajouterMembre}
                    />
                )}

                {memberToEdit && (
                    <AddMemberModal
                    initialData={memberToEdit}
                    onClose={() => setMemberToEdit(null)}
                    onSubmit={modifierMembre}
                    />
                )}

                {openAdminModal && (
                    <AddAdminModal
                    onClose={() => setOpenAdminModal(false)}
                    onSubmit={ajouterAdmin}
                    />
                )}

                {adminToEdit && (
                    <AddAdminModal
                    initialData={adminToEdit}
                    onClose={() => setAdminToEdit(null)}
                    onSubmit={modifierAdmin}
                    />
                )}
            </>
        
            {/* Modal Succès Ajout/Modification */}
            {showAddSuccess && (
                <SuccessModal
                    title="Succès"
                    description={successMessage}
                    type="success"
                    onClose={() => setShowAddSuccess(false)}
                />
            )}
            
            {/* Modal Confirmation Suppression */}
            {showDeleteConfirm && (
                <ConfirmationModal
                    title="Confirmation de suppression"
                    description={`Voulez-vous vraiment supprimer ce ${deleteType === 'membre' ? 'membre' : 'administrateur'} "${itemToDelete?.name || ''}" ?`}
                    onClose={() => {
                        setShowDeleteConfirm(false);
                        setItemToDelete(null);
                    }}
                    onConfirm={confirmDelete}
                />
            )}
            
            {/* Modal Succès Suppression */}
            {showDeleteSuccess && (
                <SuccessModal
                    title="Succès"
                    description={successMessage}
                    type="success"
                    onClose={closeDeleteSuccess}
                />
            )}
        </>
    );
}
export default EquipePage;