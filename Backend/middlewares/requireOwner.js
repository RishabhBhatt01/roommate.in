// Runs after requireAuth. Lets only users who switched on owner features pass.
const requireOwner = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Unauthorized' });
  }
  if (!req.user.isOwner) {
    return res.status(403).json({
      error: 'Switch on owner features first',
      message: 'Switch on owner features first',
    });
  }
  next();
};

export default requireOwner;
