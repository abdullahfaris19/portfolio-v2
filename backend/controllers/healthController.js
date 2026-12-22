
export const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Portfolio V2.0 API is running',
    timestamp: new Date().toISOString(),
  })
}
