const users = [
  {
    username: "user",
    password: "1234",
    role: "user"
  },
  {
    username: "driver",
    password: "1234",
    role: "driver"
  }
];

const loginUser = (req, res) => {

  const { username, password, role } = req.body;

  const foundUser = users.find(u =>
    u.username === username &&
    u.password === password &&
    u.role === role
  );

  if (!foundUser) {
    return res.json({
      success: false,
      message: "Wrong credentials"
    });
  }

  return res.json({
    success: true,
    role: foundUser.role
  });
};

module.exports = { loginUser };