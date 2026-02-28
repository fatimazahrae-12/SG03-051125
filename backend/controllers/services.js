const Service = require('../models/services.js');

const addService = async ( req , res ) => {
    try {
        // Generate unique code for the service
        const generateCode = () => {
            const timestamp = Date.now().toString().slice(-4);
            const random = Math.random().toString(36).substring(2, 5).toUpperCase();
            return `SVC-${timestamp}-${random}`;
        };

        const serviceData = {
            ...req.body,
            code: req.body.code || generateCode()
        };

        const service = await Service.create(serviceData);
        res.status(200).json(service);
    }
    catch (error) {
        // Handle duplicate code error
        if (error.code === 11000 && error.keyPattern?.code) {
            // Try again with a new code
            try {
                const serviceData = {
                    ...req.body,
                    code: `SVC-${Date.now().toString().slice(-4)}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
                };
                const service = await Service.create(serviceData);
                res.status(200).json(service);
            } catch (retryError) {
                res.status(500).json({message: "Erreur lors de la création du code unique: " + retryError.message});
            }
        } else {
            res.status(500).json({message: error.message});
        }
    }
};


const getServices = async (req, res) => {
  try {
    let services = await Service.find({});

    // Ensure all services have codes
    for (const service of services) {
      if (!service.code) {
        const code = `SVC-${Date.now().toString().slice(-4)}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
        await Service.findByIdAndUpdate(service._id, { code });
        service.code = code;
      }
    }

    services = services.map(service => ({
      ...service.toObject(),
      id: service._id.toString()
    }));

    res.status(200).json(services);
    //console.log("Services : ", services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const updateService = async (req,res) => {
    try{
        const {id} = req.params;

        // If updating and no code provided, keep existing code
        const updateData = { ...req.body };
        if (!updateData.code) {
            const existingService = await Service.findById(id);
            if (existingService && existingService.code) {
                updateData.code = existingService.code;
            }
        }

        const updatedService = await Service.findByIdAndUpdate(id, updateData, {new: true});
        if(!updatedService){
            return res.status(404).json({message: "Service Not Found!!"});
        }
        res.status(200).json(updatedService);
    }catch (error){
        res.status(500).json({message: error.message});
    }
};

const deleteService = async (req,res) => {
    try{
        const {id} = req.params;
        const service = await Service.findByIdAndDelete(id);
        if(!service){
            return res.status(404).json({message: "Service Not Found!!"});
        }
        res.status(200).json({message: "Service deleted successfully"});
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

module.exports ={
    addService,
    getServices,
    updateService,
    deleteService
}