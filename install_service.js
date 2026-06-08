var Service = require('node-windows').Service;
// Criando um novo objeto do Serviço
var svc = new Service({
    //Nome do servico
    name: '.app_metalex',
    //Descricao que vai aparecer no Gerenciamento de serviço do Windows
    description: '.app_metalex',
    //caminho absoluto do seu script
    script: 'C:\\dev\\app_metalex\\app.js'
});
svc.on('install', function () {
    svc.start();
});
// instalando o servico
svc.install();