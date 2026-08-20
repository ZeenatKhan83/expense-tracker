const Goal = require("../models/Goal");

const MS_PER_MONTH = 1000 * 60 * 60 * 24 * 30.44;

function withProgress(goal) {
  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
  const percentComplete =
    goal.targetAmount > 0 ? Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100) : 0;

  const msRemaining = new Date(goal.deadline) - new Date();
  const monthsRemaining = Math.max(msRemaining / MS_PER_MONTH, 0);

  const requiredMonthlySaving = monthsRemaining > 0.1 ? Math.round(remaining / monthsRemaining) : remaining;

  return {
    _id: goal._id,
    name: goal.name,
    targetAmount: goal.targetAmount,
    currentAmount: goal.currentAmount,
    deadline: goal.deadline,
    description: goal.description,
    remaining,
    percentComplete,
    monthsRemaining: Math.ceil(monthsRemaining),
    requiredMonthlySaving,
  };
}

const getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ user: req.user.id }).sort({ deadline: 1 });
    res.status(200).json({ success: true, data: goals.map(withProgress) });
  } catch (error) {
    next(error);
  }
};

const createGoal = async (req, res, next) => {
  try {
    const { name, targetAmount, deadline, description } = req.body;
    const goal = await Goal.create({ user: req.user.id, name, targetAmount, deadline, description });
    res.status(201).json({ success: true, data: withProgress(goal) });
  } catch (error) {
    error.statusCode = error.statusCode || 400;
    next(error);
  }
};

const updateGoal = async (req, res, next) => {
  try {
    const { name, targetAmount, deadline, description } = req.body;
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { name, targetAmount, deadline, description },
      { new: true, runValidators: true }
    );
    if (!goal) {
      res.status(404);
      throw new Error("Goal not found");
    }
    res.status(200).json({ success: true, data: withProgress(goal) });
  } catch (error) {
    next(error);
  }
};

const contributeToGoal = async (req, res, next) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      res.status(400);
      throw new Error("Contribution amount must be greater than 0");
    }

    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $inc: { currentAmount: amount } },
      { new: true, runValidators: true }
    );
    if (!goal) {
      res.status(404);
      throw new Error("Goal not found");
    }
    res.status(200).json({ success: true, data: withProgress(goal) });
  } catch (error) {
    next(error);
  }
};

const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!goal) {
      res.status(404);
      throw new Error("Goal not found");
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = { getGoals, createGoal, updateGoal, contributeToGoal, deleteGoal };