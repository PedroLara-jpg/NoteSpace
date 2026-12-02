const { Router } = require('express');
const autenticarUsuario = require('../middlewares/auth');
const notasController = require('../controllers/notasController');

const router = Router();

router.use(autenticarUsuario);

router.get('/', notasController.listarNotas);
router.get('/:id', notasController.buscarNota);
router.post('/', notasController.criarNota);
router.put('/:id', notasController.atualizarNota);
router.delete('/:id', notasController.excluirNota);

module.exports = router;
