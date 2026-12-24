const Lead = require("../models/leads.model");

const createLead = async (leadData) => {
  return Lead.create(leadData);
};

const updateLead = async (id, leadData) => {
  return Lead.findByIdAndUpdate(id, leadData, {
    new: true,
    runValidators: true,
  });
};

const getLeads = async () => {
  return Lead.find()
    .populate("serviceId")
    .sort({ createdAt: -1 })
}

const getLeadById = async (id) => {
  return Lead.findById(id).populate("serviceId")
}

const deleteLead = async (id) => {
  return Lead.findByIdAndDelete(id)
}

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
}
