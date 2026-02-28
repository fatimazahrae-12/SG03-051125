import { useNavigate } from "react-router-dom";

function SecondHeader({title, description, onBack}) {
    const navigate = useNavigate();

    const handleBack = () => {
      if (onBack) {
        onBack();
      } else {
        navigate(-1);
      }
    };
    return (
    <header
      className="bg-white shadow-sm border-b border-primary/10 sticky top-0 z-10"
    >
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <button     
              onClick={handleBack}     
              className="flex items-center space-x-2 text-violet-deep hover:text-primary transition-colors"
            >
              <div className="w-8 h-8 flex items-center justify-center">
                <i className="ri-arrow-left-line ri-lg"></i>
              </div>
              <span className="font-medium">Retour</span>
            </button>
            <div className="h-6 w-px bg-primary/20"></div>
            <h1 className="text-xl font-semibold text-navy">{title}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div
              className="flex items-center space-x-2 bg-primary/10 px-3 py-1 rounded-full"
            >
              <span className="text-sm font-medium text-primary"
                >{description}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>        
    );
}
export default SecondHeader;