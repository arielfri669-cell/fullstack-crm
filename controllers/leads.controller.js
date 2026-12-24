const leadService = require("../services/leads.service");
const serviceService = require("../services/services.service")
const { validateLead } = require("../validators/leads.validator");

const createLead = async (req, res) => {
  try {
    const error = validateLead(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    const { name, email, phone, serviceId, status } = req.body;
    const serviceExists = await serviceService.getServiceById(serviceId)

if (!serviceExists) {
  return res.status(404).json({
    success: false,
    message: "Service not found",
  })
}

    const newLead = await leadService.createLead({
      name,
      email,
      phone,
      serviceId,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
      lead: newLead,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getLeads = async (req, res) => {
  try {
    const leads = await leadService.getLeads();

    return res.status(200).json({
      success: true,
      leads,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getLead = async (req, res) => {
  try {
    const lead = await leadService.getLeadById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      lead,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateLead = async (req, res) => {
  try {
    const error = validateLead(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    const updatedLead = await leadService.updateLead(
      req.params.id,
      req.body,
    );

    if (!updatedLead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead: updatedLead,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteLead = async (req, res) => {
  try {
    const deletedLead = await leadService.deleteLead(req.params.id)

    if (!deletedLead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      })
    }

    return res.status(200).json({
      success: true,
      message: "Lead deleted successfully",
      lead: deletedLead,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}


module.exports = {
  createLead,
  getLeads,
  getLead,
  updateLead,
  deleteLead,
};