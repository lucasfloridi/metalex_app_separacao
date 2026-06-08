let express = require('express')
let app = express()
let path = require(`path`)
let session = require('express-session');
let flash = require('connect-flash'); // ou 'req-flash'
let { engine } = require(`express-handlebars`)
let fetch = require(`node-fetch`)
let cookieParser = require('cookie-parser');
let urlProtheus = 'https://aluxdo207723.protheus.cloudtotvs.com.br:4050'
// let urlProtheus = 'http://181.41.181.158:4050'
let tokenProtheus = 'Basic cmVzdF9hcHA6TWV0YWxleEAyMDI1IUAjJCU='
// let urlProtheus = 'https://metalexltda205922.protheus.cloudtotvs.com.br:4050'
// let tokenProtheus = 'Basic YWRtaW46MTIxMQ=='
let cors = require('cors');
let moment = require('moment'); // require

app.use(cors()); // This allows all origins
app.use(cookieParser('keyboard cat')); // A secret is needed for signed cookies
app.use(flash()); // Adiciona o middleware flash
app.use(session({
    secret: 'secret',
    saveUninitialized: true,
    resave: true
})); // Necessário para sessão
app.use(express.json({ limit: "50mb" }),
    express.urlencoded({ extended: true, limit: "50mb" })
)
app.use((req, res, next) => {
    res.locals.success_messages = req.flash('success');
    res.locals.error_messages = req.flash('error');
    next();
});
app.use('/static', express.static(path.join(__dirname, '/node_modules/admin-lte/dist')))
app.use(
    (req, res, next) => {
        if (req.session.loggedIn == null) {
            req.session.loggedIn = false
            // res.redirect(`/login`)
        }else{
        }
        next()
    }
)

app.get(`/login`,(req,res)=>{
    res.render(`login/login`,{layout:`login`})
})
app.post(`/login`,(req,res)=>{
    req.session.loggedIn = true
    res.redirect(`/`)
})

app.engine('handlebars', engine({
    helpers: {
        formatDate: function (cDate) {
            if (cDate) {
                // return moment(cDate).add(1, 'days').format('DD/MM/YY')
                return moment(cDate).format('DD/MM/YY')
            } else {
                return ''
            }
        },formatNumber : function(nNumber,nDec){
            return (nNumber).toFixed(nDec)
        }
    }
}))
app.set(`view engine`, `handlebars`)
app.set(`views`, `./views`)
// C:\dev\app_metalex\node_modules\admin-lte\dist

app.listen(3000)


app.get('/', (req, res) => {
    res.render('home')
})
app.get('/romaneios', async (req, res) => {
    try {

        let result = await fetch(urlProtheus + '/rest/da_dados/geral', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': tokenProtheus,
                'Accept-Charset': 'UTF-8'
            },
            body: `{"query":"SELECT ZO_PLACA,ZO_CARGA,ZO_NUMOS,ZO_COD,ZO_STATUS,ZO_PEDIDO,ZO_OBS
            ,CONVERT(DATE,iif(ZO_DATA='',null,ZO_DATA)) DATA_SEPARACAO
            ,B1_XGRLIGA,B1_XVARIAN,B1_XBITOLA,B1_XCOMPRI
            ,A1_NOME,ZO_QUANT,ZO_XQTAMAR,ZO_VOLUMES
            ,IIF(ISNULL(SEPARADOS,0) >=ZO_XQTAMAR,'SEPARADO','A SEPARAR') STATUS_QTDE
            ,CASE ZO_STATUS 
                WHEN '0' THEN 'ELABORACAO' 
                WHEN '1' THEN 'PROGRAMADA' 
                WHEN '2' THEN 'EM SEPARACAO' 
                WHEN '3' THEN 'SEPARADA' 
                WHEN '4' THEN 'ANALISADA' 
                ELSE ZO_STATUS
            END
            STATUS
            ,ISNULL(B2_QATU-B2_QEMP,0) DISPONIVEL
            ,CASE 
                WHEN ISNULL(B2_QATU-B2_QEMP,0)>ZO_QUANT THEN 'DISPONIVEL'
                WHEN ISNULL(B2_QATU-B2_QEMP,0)>0 THEN 'PARCIALMENTE'
                ELSE 'INDISPONIVEL'
            END STATUS_ESTOQUE
            FROM SZO010 SZO 
                INNER JOIN SA1010 SA1 ON SA1.D_E_L_E_T_='' AND A1_COD=ZO_CLIENTE AND A1_LOJA=ZO_LOJA
                INNER JOIN SB1010 SB1 ON SB1.D_E_L_E_T_='' AND B1_COD=ZO_COD
                LEFT JOIN SB2010 SB2 ON SB2.D_E_L_E_T_='' AND B1_FILIAL=SUBSTRING(B2_FILIAL,1,2) AND B1_COD=B2_COD AND B2_LOCAL='29' 
                LEFT JOIN (SELECT ZP_NUMOS,COUNT(*) SEPARADOS 
                    FROM SZP010 SZP 
                    WHERE SZP.D_E_L_E_T_='' 
                    GROUP BY ZP_NUMOS ) SZP ON ZP_NUMOS=ZO_NUMOS 
        WHERE SZO.D_E_L_E_T_='' AND ZO_XQTAMAR>0
        AND ZO_STATUS NOT IN ('4','5')
        AND ZO_XQTAMAR-ZO_VOLUMES>0
        ORDER BY ZO_DATA,ZO_NUMOS,ZO_PLACA,ZO_CARGA DESC
        "}`
        })
        let response = await result.json()
        console.log(response[0])

        res.render(`romaneios/romaneios`, { oss: response })
    } catch (error) {
        res.send(error)
    }

})
app.get('/romaneio', async (req, res) => {
    // console.log(req.query.id)
    try {

        let resultSZO = await fetch(urlProtheus + '/rest/da_dados/geral', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': tokenProtheus,
                'Accept-Charset': 'UTF-8'
            },
            body: `{"query":"SELECT ZO_PLACA,ZO_CARGA,ZO_NUMOS,ZO_PEDIDO,ZO_COD,B1_DESC,B1_XGRLIGA,B1_XVARIAN,B1_XBITOLA,B1_XCOMPRI,A1_NOME,ZO_QUANT,ZO_XQTAMAR,B1_LOCPAD
            ,ISNULL(SEPARADOS,0) SEPARADOS,ZO_XQTAMAR-ISNULL(SEPARADOS,0) SALDO
            ,ZO_OBS
        FROM SZO010 SZO 
            INNER JOIN SA1010 SA1 ON SA1.D_E_L_E_T_='' AND A1_COD=ZO_CLIENTE AND A1_LOJA=ZO_LOJA
            INNER JOIN SB1010 SB1 ON SB1.D_E_L_E_T_='' AND B1_COD=ZO_COD
            LEFT JOIN (SELECT ZP_NUMOS,COUNT(*) SEPARADOS 
            FROM SZP010 SZP 
            WHERE SZP.D_E_L_E_T_='' 
            GROUP BY ZP_NUMOS ) SZP ON ZP_NUMOS=ZO_NUMOS 
            WHERE SZO.D_E_L_E_T_='' AND ZO_XQTAMAR>0
        AND ZO_NUMOS='${req.query.id}'
        ORDER BY ZO_PLACA,ZO_CARGA,ZO_NUMOS DESC
        "}`
        })
        let romaneio = await resultSZO.json()
        let dados = romaneio[0]
        // console.log(dados.ZO_PRODUTO)
        let resultSB8 = await fetch(urlProtheus + '/rest/da_dados/geral', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': tokenProtheus,
                'Accept-Charset': 'UTF-8'
            },
            body: `{"query":"SELECT B8_PRODUTO,B8_LOTECTL,B8_SALDO,B8_SALDO2,B8_EMPENHO
            FROM SB8010 SB8
            WHERE SB8.D_E_L_E_T_='' AND B8_FILIAL='0201' 
            AND B8_SALDO-B8_EMPENHO>0
            AND B8_LOTECTL NOT LIKE 'L%'
            AND B8_LOCAL='29' 
            AND B8_PRODUTO='${dados.ZO_COD}'
            ORDER BY B8_LOTECTL
        "}`
        })
        let lotesSB8 = await resultSB8.json()
        // console.log(lotesSB8)

        let resultSZP = await fetch(urlProtheus + '/rest/da_dados/geral', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': tokenProtheus,
                'Accept-Charset': 'UTF-8'
            },
            body: `{"query":"
        SELECT ROW_NUMBER() OVER (PARTITION BY ZP_NUMOS ORDER BY ZP_NUMOS) INDICE,ZP_DOCSDD,ZP_ITEM,DD_QTSEGUM
        ,ZP_NUMOS,ZP_LOTECTL,ZP_QUANT
        FROM SZP010 SZP 
            INNER JOIN SDD010 SDD ON SDD.D_E_L_E_T_='' AND DD_FILIAL=ZP_FILIAL AND DD_DOC=ZP_DOCSDD
        WHERE SZP.D_E_L_E_T_='' 
        AND ZP_NUMOS='${req.query.id}'
        ORDER BY ZP_LOTECTL
        "}`
        })
        let separados = await resultSZP.json()
        if (resultSZP.status != 200) {
            console.log(separados.status)
            console.log(separados)
            res.send(separados)
            return
        }
        // console.log('render')
        res.render(`romaneios/romaneio`, { dados, separados, lotesSB8, message: req.flash('error') })
    } catch (error) {
        res.send(error)
    }

})

app.post('/separar', async (req, res) => {
    try {
        console.log(req.query.id)
        // console.log(req.body)
        data = {
            'ZO_NUMOS': req.query.id,
            'ZO_PRODUTO': req.body.idProduto,
            'ZP_LOCAL': `29`,
            'ZP_LOTECTL': req.body.lote
        }
        console.log(data)
        let result = await fetch(urlProtheus + '/rest/API_ACD_METALEX', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                'Authorization': tokenProtheus,
                'Accept-Charset': 'UTF-8'
            },
            body: JSON.stringify(data)
        })
        let response = await result.json()
        console.log(response)
        if (result.status == 200) {
            // res.redirect(`/romaneio?id=${req.query.id}`)
            req.flash('success', "Separacao gerada: " + response.mensagem);
        } else {
            req.flash('error', response.error);
        }
        res.redirect(`/romaneio?id=${req.query.id}`)
    } catch (error) {
        res.send(error)
    }
})