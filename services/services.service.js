const Service = require("../models/service.model");

const getServices = async () => {
  return Service.find().sort({ createdAt: -1 });
};

const getServiceById = async (id) => {
  return Service.findById(id);
};

const createService = async (serviceData) => {
  return Service.create(serviceData);
};

const updateService = async (id, serviceData) => {
  return Service.findByIdAndUpdate(
    id,
    serviceData,
    {
      new: true,
      runValidators: true,
    },
  );
};

const deleteService = async (id) => {
  return Service.findByIdAndDelete(id);
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};