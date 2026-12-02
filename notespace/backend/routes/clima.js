const { Router } = require('express');
const autenticarUsuario = require('../middlewares/auth');
const climaController = require('../controllers/climaController');

const router = Router();

router.use(autenticarUsuario);

router.get('/buscar', climaController.buscarClimaPorCidade);
router.get('/', climaController.buscarClimaPorCoordenadas);

module.exports = router;
