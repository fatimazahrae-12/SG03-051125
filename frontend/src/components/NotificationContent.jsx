function NotificationContent({message, time, onMarkAsRead}) {
    return (
        <div
        className="flex justify-between items-start p-3 bg-blue-50 rounded-lg"
        >
            <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                    <div className="text-sm font-medium text-navy">
                    {message}
                    </div>
                    <div className="text-xs text-violet-deep">{time}</div>
                </div>
            </div>
            <button
                onClick={onMarkAsRead}
                className="text-xs text-blue-600 hover:underline ml-5 px-2"
            >
                Marquer comme lue
            </button>

        </div>        
    );
}
export default NotificationContent;