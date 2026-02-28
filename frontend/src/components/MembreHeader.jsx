import logo from '../assets/LOGO3.png';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Notification from './Notification';
import ChatGlobalWidget from './ChatGlobalWidget';
import { useNotifications } from '../context/NotificationContext';


function MembreHeader({ icon, name, job,onStatusChange, newAssignations,onMarkOneAsRead }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [ showEdit, setShowEdit ] = useState(false);
    const dropdownRef = useRef(null);
    const { chatNotifications, markChatAsRead, unreadChatCount, clearAllChatNotifications } = useNotifications();
    
    const notificationCount = (newAssignations?.length || 0) + (chatNotifications?.length || 0);
    const [showNotification, setshowNotification] = useState(false);
    const [showChatWidget, setShowChatWidget] = useState(false);
    const [selectedChatUser, setSelectedChatUser] = useState(null);

    // Fermer le dropdown en cliquant ailleurs
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowEdit(false);
            }
        }
        
        if (showEdit) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        // Cleanup à la désactivation
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showEdit]);

    const statusIcon = (status) =>{
        switch (status) {
            case 'En ligne':
                return "w-2 h-2 bg-green-500 rounded-full mr-2";
            case 'Occupé(e)':
                return "w-2 h-2 bg-yellow-500 rounded-full mr-2";
            case 'Hors ligne':
                return "w-2 h-2 bg-red-500 rounded-full mr-2";
            default:
                return "w-2 h-2 bg-gray-400 rounded-full mr-2";
        }
    }
    const statusText = (status) =>{
        switch (status) {
            case 'En ligne':
                return "text-green-600";
            case 'Occupé(e)':
                return "text-yellow-500";
            case 'Hors ligne':
                return "text-red-500";
            default:
                return "text-gray-400";
        }
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (

        <header className="bg-white shadow-sm border-b border-primary/10 ">
            <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center  space-x-8">
                        <div className="flex items-center space-x-4">
                            <img src={logo} alt="Logo" width="220" className="rounded-lg" />
                        </div>

                        <div className="absolute left-1/2 transform -translate-x-1/2">
                            <h2 className="text-primary text-lg font-medium border-b-2 border-primary pb-1">
                                Tâches Assignées
                            </h2>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => setShowChatWidget(true)}
                            className="relative w-10 h-10 flex items-center justify-center text-navy hover:text-primary transition-colors"
                            title="Ouvrir le chat"
                        >
                            <i className="ri-message-3-line ri-xl"></i>
                            {(unreadChatCount > 0) && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                                    {unreadChatCount > 99 ? '99+' : unreadChatCount}
                                </span>
                            )}
                        </button>

                        <button
                            onClick = {() => setshowNotification(true)}
                            className="relative w-10 h-10 flex items-center justify-center text-navy hover:text-primary transition-colors"
                            >
                            <i className="ri-notification-3-line ri-xl"></i>
                            {notificationCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                                {notificationCount}
                            </span>
                            )}                      
                        </button>    

                        <div className="team-member bg-white rounded-lg px-3 py-2 shadow-sm border border-primary/10 " >
                            <div className="flex items-start justify-between ">                
                                <div>
                                <div className="text-navy font-medium">{name}</div>
                                <div className="text-sm text-violet-deep">{job}</div>
                                </div>
                                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold">{icon}</div>
                            </div>

                            <div className="flex items-center justify-between space-x-5 relative">
                            

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center  text-navy hover:text-red-600 transition-colors"
                                    //title="Déconnexion"
                                >
                                    <i className="ri-logout-box-r-line ri-lg "></i>Déconnexion
                                </button>

                                {showEdit && (
                                        <div ref={dropdownRef} className="absolute right-0 mt-2 w-48 bg-white border border-primary/10 rounded-lg shadow-lg z-50">
                                            <ul className="py-1 text-sm text-navy">
                                            {statuses.map((s) => (
                                                <li key={s}>
                                                <button
                                                    onClick={() => {
                                                        if(onStatusChange) {onStatusChange(s);}
                                                        setShowEdit(false);
                                                    }}
                                                    className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${
                                                    status === s ? "font-semibold text-primary" : ""
                                                    }`}
                                                >
                                                    {s}
                                                </button>
                                                </li>
                                            ))}
                                            </ul>
                                        </div>
                                )}

                            </div>

                        </div>
                    </div>
                </div>
            </div>
            {showNotification && (
              <Notification 
                onClose={() => {setshowNotification(false)}} 
                newAssignations={newAssignations} 
                chatNotifications={chatNotifications}
                onMarkOneAsRead={onMarkOneAsRead}
                onMarkChatAsRead={markChatAsRead}
                onClearAllChatNotifications={clearAllChatNotifications}
              />
            )}

            {showChatWidget && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg w-full max-w-2xl h-[80vh] flex flex-col">
                  <ChatGlobalWidget 
                    onClose={() => {
                      setShowChatWidget(false);
                      setSelectedChatUser(null);
                    }}
                    selectedUser={selectedChatUser}
                  />
                </div>
              </div>
            )}
        </header>
    );
}
export default MembreHeader;