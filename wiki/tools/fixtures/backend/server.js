const express = require('express');
const app = express();
const teacherRoutes = require("./routes/teacherRoutes");
app.use('/api', createApiLimiter({ windowMs: 1 }));
app.use("/api/teacher", teacherRoutes);
app.use('/api/teachers', teacherRoutes);
app.use("/api/feedback", require("./routes/feedbackRoutes"));
