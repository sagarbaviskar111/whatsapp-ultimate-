import AutoReplyRule from '../models/AutoReplyRule.js';

export const getRules = async (req, res) => {
  try {
    const rules = await AutoReplyRule.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createRule = async (req, res) => {
  try {
    const { name, keyword, matchType, replyText, enabled } = req.body;
    const newRule = await AutoReplyRule.create({
      user: req.user._id, name, keyword, matchType: matchType || 'Contains', replyText, enabled
    });
    res.status(201).json(newRule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateRule = async (req, res) => {
  try {
    const updated = await AutoReplyRule.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteRule = async (req, res) => {
  try {
    await AutoReplyRule.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Rule structurally deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
