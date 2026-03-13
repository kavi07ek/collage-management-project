const { sequelize } = require('./models');

async function sync() {
    try {
        await sequelize.sync({ alter: true });
        console.log('Database synced successfully');
    } catch (error) {
        console.error('Error syncing database:', error);
    } finally {
        process.exit(0);
    }
}

sync();
