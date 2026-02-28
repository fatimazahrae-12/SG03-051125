import React from "react";

const SuccessModal = ({ title, description, onClose, type = "success" }) => {
  const getIcon = () => {
    switch (type) {
      case "success":
        return "ri-checkbox-circle-line";
      case "warning":
        return "ri-alert-line";
      case "info":
        return "ri-information-line";
      default:
        return "ri-checkbox-circle-line";
    }
  };

  const getColors = () => {
    switch (type) {
      case "success":
        return {
          bg: "bg-green-50",
          text: "text-green-800",
          border: "border-green-200",
          icon: "text-green-600"
        };
      case "warning":
        return {
          bg: "bg-yellow-50",
          text: "text-yellow-800",
          border: "border-yellow-200",
          icon: "text-yellow-600"
        };
      case "info":
        return {
          bg: "bg-blue-50",
          text: "text-blue-800",
          border: "border-blue-200",
          icon: "text-blue-600"
        };
      default:
        return {
          bg: "bg-green-50",
          text: "text-green-800",
          border: "border-green-200",
          icon: "text-green-600"
        };
    }
  };

  const colors = getColors();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-xl p-8 max-w-lg w-1/2 mx-auto border ${colors.border} shadow-xl`}>
        <div className="text-center">
          <div className={`w-20 h-20 ${colors.bg} rounded-full flex items-center justify-center mx-auto mb-6`}>
            <i className={`ri-2x ${getIcon()} ${colors.icon}`}></i>
          </div>
          <h3 className={`text-2xl font-bold ${colors.text} mb-4`}>
            {title}
          </h3>
          <p className={`text-gray-600 text-lg mb-8`}>
            {description}
          </p>
          <button
            onClick={onClose}
            className={`px-8 py-3 ${colors.bg} ${colors.text} rounded-lg hover:opacity-90 transition-opacity font-medium`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;