const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const xml2js = require('xml2js');

const app = express();

app.use(cors());
app.use(express.json());

const SECRET = 'MEI_SECRET_KEY';

const db = new sqlite3.Database('./database.sqlite');


// ==========================================
// TABELAS
// ==========================================

db.serialize(() => {

  // USERS

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'employee',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // CLIENTS

  db.run(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      phone TEXT,
      email TEXT,
      cpf TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // CATEGORIES

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // PRODUCTS

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      price REAL,
      stock INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 5,
      category TEXT,
      barcode TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // STOCK MOVEMENTS

db.run(`
  CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    type TEXT,
    quantity INTEGER,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP

  )
`);
  
  // SALES

  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client TEXT,
      product TEXT,
      quantity INTEGER,
      total REAL,
      payment_method TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

   // INVOICES

db.run(`
  CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    number TEXT,
    client TEXT,
    company TEXT,
    cnpj TEXT,
    total REAL,
    qr_code TEXT,
    access_key TEXT,
    items TEXT,
    emission_date TEXT,
    xml TEXT,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);


  // FINANCIAL

  db.run(`
    CREATE TABLE IF NOT EXISTS financial (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT,
      description TEXT,
      amount REAL,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // SETTINGS

  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT,
      mei_limit REAL DEFAULT 81000,
      dark_mode INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // NOTIFICATIONS

  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      message TEXT,
      readed INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

});


// ==========================================
// TESTE API
// ==========================================

app.get('/', (req, res) => {

  res.send('API funcionando');

});


// ==========================================
// AUTH
// ==========================================

function auth(req, res, next) {

  const authHeader = req.headers.authorization;

  if (!authHeader) {

    return res.status(401).json({
      error: 'Token não enviado'
    });
  }

  const token = authHeader.split(' ')[1];

  try {

    const decoded = jwt.verify(token, SECRET);

    req.user = decoded;

    next();

  } catch {

    return res.status(401).json({
      error: 'Token inválido'
    });
  }
}

// ==========================================
// ADMIN ONLY
// ==========================================

function adminOnly(req, res, next) {

  if (req.user.role !== 'admin') {

    return res.status(403).json({

      error:
        'Acesso permitido apenas para administradores'

    });

  }

  next();

}

// ==========================================
// LOGIN
// ==========================================

app.post('/login', (req, res) => {

  const { email, password } = req.body;

  db.get(
    `
    SELECT *
    FROM users
    WHERE email = ?
    `,
    [email],
    async (err, user) => {

      if (err) {

        return res.status(500).json({
          error: 'Erro servidor'
        });
      }

      if (!user) {

        return res.status(401).json({
          error: 'Usuário não encontrado'
        });
      }

      const validPassword = await bcrypt.compare(
        password,
        user.password
      );

      if (!validPassword) {

        return res.status(401).json({
          error: 'Senha inválida'
        });
      }

      const token = jwt.sign(

  {
    id: user.id,
    email: user.email,
    role: user.role
  },

  SECRET,

  {
    expiresIn: '1d'
  }
);

res.json({

  token,

  user: {

    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role

  }

});

    }
  );

});

// ==========================================
// DASHBOARD
// ==========================================

app.get('/dashboard', auth, (req, res) => {

  db.get(
    `
    SELECT
      IFNULL(SUM(total),0) as totalSales,
      COUNT(*) as totalOrders
    FROM sales
    `,
    [],
    (err, salesData) => {

      if (err) {
        return res.status(500).json(err);
      }

      db.get(
        `
        SELECT COUNT(*) as totalClients
        FROM clients
        `,
        [],
        (err, clientsData) => {

          if (err) {
            return res.status(500).json(err);
          }

          db.get(
            `
            SELECT COUNT(*) as totalProducts
            FROM products
            `,
            [],
            (err, productsData) => {

              if (err) {
                return res.status(500).json(err);
              }

              db.get(
                `
                SELECT mei_limit
                FROM settings
                ORDER BY id DESC
                LIMIT 1
                `,
                [],
                (err, settingsData) => {

                  const meiLimit =
                    settingsData?.mei_limit || 81000;

                  const percentage =
                    (salesData.totalSales / meiLimit) * 100;

                  let alert = '';

                  if (
                    percentage >= 50 &&
                    percentage < 80
                  ) {

                    alert =
                      'Atenção: você já utilizou mais de 50% do limite MEI';

                  }

                  if (percentage >= 80) {

                    alert =
                      'URGENTE: limite MEI quase atingido';

                  }

                  res.json({

                    totalSales:
                      salesData.totalSales,

                    totalOrders:
                      salesData.totalOrders,

                    totalClients:
                      clientsData.totalClients,

                    totalProducts:
                      productsData.totalProducts,

                    meiLimit,

                    percentage,

                    alert

                  });

                }
              );

            }
          );

        }
      );

    }
  );

});


// ==========================================
// USERS
// ==========================================

app.get('/users', auth, adminOnly, (req, res) => {
  db.all(
    `
    SELECT
      id,
      name,
      email,
      role,
      created_at
    FROM users
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/users', auth, adminOnly, async (req, res) => {

  try {

    const {
      name,
      email,
      password,
      role
    } = req.body;

    const hashPassword =
      await bcrypt.hash(password, 10);

    db.run(
      `
      INSERT INTO users(
        name,
        email,
        password,
        role
      )
      VALUES(?,?,?,?)
      `,
      [
        name,
        email,
        hashPassword,
        role || 'employee'
      ],
      function(err) {

        if (err) {

          return res.status(500).json({
            error: 'Erro ao cadastrar usuário'
          });

        }

        res.json({

          id: this.lastID,

          message:
            'Usuário cadastrado'

        });

      }
    );

  } catch {

    res.status(500).json({
      error: 'Erro interno'
    });

  }

});


app.put('/users/:id', auth, adminOnly, async (req, res) => {

  try {

    const { id } = req.params;

    const {
      name,
      email,
      password,
      role
    } = req.body;

    const hashPassword =
      await bcrypt.hash(password, 10);

    db.run(
      `
      UPDATE users
      SET
        name = ?,
        email = ?,
        password = ?,
        role = ?
      WHERE id = ?
      `,
      [
        name,
        email,
        hashPassword,
        role,
        id
      ],
      function(err) {

        if (err) {

          return res.status(500).json(err);

        }

        res.json({

          updated: this.changes,

          message:
            'Usuário atualizado'

        });

      }
    );

  } catch {

    res.status(500).json({
      error: 'Erro interno'
    });

  }

});


app.delete('/users/:id', auth, adminOnly, (req, res) => {

  const { id } = req.params;

  db.run(
    `
    DELETE FROM users
    WHERE id = ?
    `,
    [id],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        deleted: this.changes,
        message: 'Usuário removido'
      });

    }
  );

});


// ==========================================
// CLIENTS
// ==========================================

app.get('/clients', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM clients
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/clients', auth, (req, res) => {

  const {
    name,
    phone,
    email,
    cpf,
    address
  } = req.body;

  db.run(
    `
    INSERT INTO clients(
      name,
      phone,
      email,
      cpf,
      address
    )
    VALUES(?,?,?,?,?)
    `,
    [
      name,
      phone,
      email,
      cpf,
      address
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        message: 'Cliente cadastrado'
      });

    }
  );

});


app.put('/clients/:id', auth, (req, res) => {

  const { id } = req.params;

  const {
    name,
    phone,
    email,
    cpf,
    address
  } = req.body;

  db.run(
    `
    UPDATE clients
    SET
      name = ?,
      phone = ?,
      email = ?,
      cpf = ?,
      address = ?
    WHERE id = ?
    `,
    [
      name,
      phone,
      email,
      cpf,
      address,
      id
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        updated: this.changes,
        message: 'Cliente atualizado'
      });

    }
  );

});


app.delete('/clients/:id', auth, (req, res) => {

  const { id } = req.params;

  db.run(
    `
    DELETE FROM clients
    WHERE id = ?
    `,
    [id],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        deleted: this.changes,
        message: 'Cliente removido'
      });

    }
  );

});


// ==========================================
// PRODUCTS
// ==========================================

app.get('/products', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM products
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/products', auth, (req, res) => {

  const {
    name,
    price,
    stock,
    min_stock,
    category,
    barcode
  } = req.body;

  db.run(
    `
    INSERT INTO products(
      name,
      price,
      stock,
      min_stock,
      category,
      barcode
    )
    VALUES(?,?,?,?,?,?)
    `,
    [
      name,
      price,
      stock || 0,
      min_stock || 5,
      category,
      barcode
    ],
    function(err) {

      if (err) {

        return res.status(500).json(err);

      }

      const productId = this.lastID;

      // ============================
      // REGISTRAR ENTRADA
      // ============================

      db.run(
        `
        INSERT INTO stock_movements(
          product_id,
          type,
          quantity,
          reason
        )
        VALUES(?,?,?,?)
        `,
        [
          productId,
          'ENTRADA',
          stock || 0,
          'Cadastro inicial'
        ]
      );

      res.json({

        id: productId,

        message:
          'Produto cadastrado'

      });

    }
  );

});

app.put('/products/:id', auth, (req, res) => {

  const { id } = req.params;

  const {
    name,
    price,
    stock,
    category,
    barcode
  } = req.body;

  db.run(
    `
    UPDATE products
    SET
      name = ?,
      price = ?,
      stock = ?,
      category = ?,
      barcode = ?
    WHERE id = ?
    `,
    [
      name,
      price,
      stock,
      category,
      barcode,
      id
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        updated: this.changes,
        message: 'Produto atualizado'
      });

    }
  );

});


app.delete('/products/:id', auth, (req, res) => {

  const { id } = req.params;

  db.run(
    `
    DELETE FROM products
    WHERE id = ?
    `,
    [id],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        deleted: this.changes,
        message: 'Produto removido'
      });

    }
  );

});


// ==========================================
// SALES
// ==========================================

app.get('/sales', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM sales
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/sales', auth, (req, res) => {

  const {
    client,
    product,
    quantity,
    total,
    payment_method
  } = req.body;

  db.run(
    `
    INSERT INTO sales(
      client,
      product,
      quantity,
      total,
      payment_method
    )
    VALUES(?,?,?,?,?)
    `,
    [
      client,
      product,
      quantity,
      total,
      payment_method
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      // ============================
// BAIXAR ESTOQUE
// ============================

db.run(
  `
  UPDATE products
  SET stock = stock - ?
  WHERE name = ?
  `,
  [
    quantity,
    product
  ]
);

res.json({

  id: this.lastID,

  message:
    'Venda cadastrada'

});

    }
  );

});


app.put('/sales/:id', auth, (req, res) => {

  const { id } = req.params;

  const {
    client,
    product,
    quantity,
    total,
    payment_method
  } = req.body;

  db.run(
    `
    UPDATE sales
    SET
      client = ?,
      product = ?,
      quantity = ?,
      total = ?,
      payment_method = ?
    WHERE id = ?
    `,
    [
      client,
      product,
      quantity,
      total,
      payment_method,
      id
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        updated: this.changes,
        message: 'Venda atualizada'
      });

    }
  );

});


app.delete('/sales/:id', auth, (req, res) => {

  const { id } = req.params;

  db.run(
    `
    DELETE FROM sales
    WHERE id = ?
    `,
    [id],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        deleted: this.changes,
        message: 'Venda removida'
      });

    }
  );

});


// ==========================================
// INVOICES
// ==========================================

app.get('/invoices', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM invoices
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/invoices', auth, (req, res) => {

  const {
    number,
    client,
    total,
    qr_code,
    status
  } = req.body;

  db.run(
    `
    INSERT INTO invoices(
      number,
      client,
      total,
      qr_code,
      status
    )
    VALUES(?,?,?,?,?)
    `,
    [
      number,
      client,
      total,
      qr_code,
      status
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        message: 'Nota cadastrada'
      });

    }
  );

});


// ==========================================
// FINANCIAL
// ==========================================

app.get('/financial', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM financial
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/financial', auth, (req, res) => {

  const {
    type,
    description,
    amount,
    category
  } = req.body;

  db.run(
    `
    INSERT INTO financial(
      type,
      description,
      amount,
      category
    )
    VALUES(?,?,?,?)
    `,
    [
      type,
      description,
      amount,
      category
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        message: 'Financeiro cadastrado'
      });

    }
  );

});


// ==========================================
// SETTINGS
// ==========================================

app.get('/settings', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM settings
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/settings', auth, (req, res) => {

  const {
    company_name,
    mei_limit,
    dark_mode
  } = req.body;

  db.run(
    `
    INSERT INTO settings(
      company_name,
      mei_limit,
      dark_mode
    )
    VALUES(?,?,?)
    `,
    [
      company_name,
      mei_limit,
      dark_mode
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        message: 'Configuração salva'
      });

    }
  );

});


// ==========================================
// NOTIFICATIONS
// ==========================================

app.get('/notifications', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM notifications
    ORDER BY id DESC
    `,
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(rows);

    }
  );

});


app.post('/notifications', auth, (req, res) => {

  const {
    title,
    message
  } = req.body;

  db.run(
    `
    INSERT INTO notifications(
      title,
      message
    )
    VALUES(?,?)
    `,
    [
      title,
      message
    ],
    function(err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: this.lastID,
        message: 'Notificação criada'
      });

    }
  );

});


// ==========================================
// PROFILE
// ==========================================

app.get('/profile', auth, (req, res) => {

  res.json({

    message: 'Usuário autenticado',

    user: req.user

  });

});


// ==========================================
// SCANNER QR CODE NF-E REAL
// ==========================================

app.post('/scan/nfe', auth, async (req, res) => {

  try {

    const { qrCodeUrl } = req.body;

    if (!qrCodeUrl) {

      return res.status(400).json({
        error: 'QR Code não enviado'
      });

    }

    // ======================================
    // BUSCAR XML NF-E
    // ======================================

    const response = await axios.get(qrCodeUrl);

    const xml = response.data;

    // ======================================
    // CONVERTER XML
    // ======================================

    xml2js.parseString(xml, async (err, result) => {

      if (err) {

        return res.status(500).json({
          error: 'Erro ao interpretar XML'
        });

      }

      try {

        const nfe =
          result.nfeProc.NFe[0].infNFe[0];

        const ide =
          nfe.ide[0];

        const emit =
          nfe.emit[0];

        const total =
          nfe.total[0].ICMSTot[0];

        const det =
          nfe.det || [];

        // ==================================
        // PRODUTOS
        // ==================================

        const items = det.map((item) => {

          return {

            code:
              item.prod[0].cProd[0],

            name:
              item.prod[0].xProd[0],

            quantity:
              item.prod[0].qCom[0],

            price:
              item.prod[0].vUnCom[0],

            total:
              item.prod[0].vProd[0]

          };

        });

        // ==================================
        // DADOS NF
        // ==================================

        const invoiceData = {

          number:
            ide.nNF[0],

          company:
            emit.xNome[0],

          cnpj:
            emit.CNPJ[0],

          total:
            total.vNF[0],

          access_key:
            nfe.$.Id,

          items:
            JSON.stringify(items),

          qr_code:
            qrCodeUrl,

          status:
            'IMPORTADA'

        };

        // ==================================
        // SALVAR NOTA
        // ==================================

        db.run(
          `
          INSERT INTO invoices(
            number,
            company,
            cnpj,
            total,
            access_key,
            items,
            qr_code,
            status
          )
          VALUES(?,?,?,?,?,?,?,?)
          `,
          [
            invoiceData.number,
            invoiceData.company,
            invoiceData.cnpj,
            invoiceData.total,
            invoiceData.access_key,
            invoiceData.items,
            invoiceData.qr_code,
            invoiceData.status
          ],
          function(err) {

            if (err) {

              return res.status(500).json({
                error: 'Erro ao salvar nota'
              });

            }

            // ==============================
            // CADASTRAR PRODUTOS AUTOMÁTICO
            // ==============================

            items.forEach((product) => {

              db.run(
                `
                INSERT INTO products(
                  name,
                  price,
                  stock,
                  category,
                  barcode
                )
                VALUES(?,?,?,?,?)
                `,
                [
                  product.name,
                  product.price,
                  product.quantity,
                  'NF-E',
                  product.code
                ]
              );

            });

            res.json({

              success: true,

              invoiceId:
                this.lastID,

              invoice:
                invoiceData,

              products:
                items

            });

          }
        );

      } catch {

        res.status(500).json({
          error: 'Erro ao processar NF-e'
        });

      }

    });

  } catch (error) {

    res.status(500).json({

      error:
        'Erro ao consultar QR Code'

    });

  }

});

// ==========================================
// ENTRADA ESTOQUE
// ==========================================

app.post('/stock/entry', auth, (req, res) => {

  const {
    product_id,
    quantity,
    reason
  } = req.body;

  db.run(
    `
    UPDATE products
    SET stock = stock + ?
    WHERE id = ?
    `,
    [
      quantity,
      product_id
    ],
    function(err) {

      if (err) {

        return res.status(500).json(err);

      }

      db.run(
        `
        INSERT INTO stock_movements(
          product_id,
          type,
          quantity,
          reason
        )
        VALUES(?,?,?,?)
        `,
        [
          product_id,
          'ENTRADA',
          quantity,
          reason || 'Entrada manual'
        ]
      );

      res.json({

        success: true,

        message:
          'Entrada realizada'

      });

    }
  );

});

// ==========================================
// SAÍDA ESTOQUE
// ==========================================

app.post('/stock/output', auth, (req, res) => {

  const {
    product_id,
    quantity,
    reason
  } = req.body;

  db.get(
    `
    SELECT *
    FROM products
    WHERE id = ?
    `,
    [product_id],
    (err, product) => {

      if (err || !product) {

        return res.status(404).json({
          error: 'Produto não encontrado'
        });

      }

      if (product.stock < quantity) {

        return res.status(400).json({
          error: 'Estoque insuficiente'
        });

      }

      db.run(
        `
        UPDATE products
        SET stock = stock - ?
        WHERE id = ?
        `,
        [
          quantity,
          product_id
        ],
        function(err) {

          if (err) {

            return res.status(500).json(err);

          }

          db.run(
            `
            INSERT INTO stock_movements(
              product_id,
              type,
              quantity,
              reason
            )
            VALUES(?,?,?,?)
            `,
            [
              product_id,
              'SAIDA',
              quantity,
              reason || 'Saída manual'
            ]
          );

          res.json({

            success: true,

            message:
              'Saída realizada'

          });

        }
      );

    }
  );

});

// ==========================================
// ESTOQUE BAIXO
// ==========================================

app.get('/stock/low', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM products
    WHERE stock <= min_stock
    ORDER BY stock ASC
    `,
    [],
    (err, rows) => {

      if (err) {

        return res.status(500).json(err);

      }

      res.json(rows);

    }
  );

});

// ==========================================
// MOVIMENTAÇÃO ESTOQUE
// ==========================================

app.get('/stock/movements', auth, (req, res) => {

  db.all(
    `
    SELECT
      stock_movements.*,
      products.name as product_name
    FROM stock_movements
    LEFT JOIN products
      ON products.id = stock_movements.product_id
    ORDER BY stock_movements.id DESC
    `,
    [],
    (err, rows) => {

      if (err) {

        return res.status(500).json(err);

      }

      res.json(rows);

    }
  );

});

// ==========================================
// SERVER
// ==========================================

app.listen(3000, () => {

  console.log('Servidor rodando na porta 3000');

});

// ==========================================
// RELATÓRIO PDF
// ==========================================

app.get('/report/pdf', auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM sales
    ORDER BY id DESC
    `,
    [],
    (err, sales) => {

      if (err) {

        return res.status(500).json(err);

      }

      const doc = new PDFDocument();

      const fileName =
        `relatorio-${Date.now()}.pdf`;

      const filePath =
        path.join(__dirname, 'reports', fileName);

      const stream =
        fs.createWriteStream(filePath);

      doc.pipe(stream);

      // ======================================
      // TÍTULO
      // ======================================

      doc
        .fontSize(22)
        .text('RELATÓRIO DE VENDAS', {
          align: 'center'
        });

      doc.moveDown();

      // ======================================
      // DATA
      // ======================================

      doc
        .fontSize(12)
        .text(
          `Gerado em: ${new Date().toLocaleString()}`
        );

      doc.moveDown();

      // ======================================
      // VENDAS
      // ======================================

      let totalGeral = 0;

      sales.forEach((sale) => {

        totalGeral += Number(sale.total);

        doc
          .fontSize(14)
          .text(`Venda #${sale.id}`);

        doc
          .fontSize(12)
          .text(`Cliente: ${sale.client}`);

        doc.text(`Produto: ${sale.product}`);

        doc.text(`Quantidade: ${sale.quantity}`);

        doc.text(`Pagamento: ${sale.payment_method}`);

        doc.text(`Total: R$ ${sale.total}`);

        doc.moveDown();

      });

      // ======================================
      // TOTAL
      // ======================================

      doc.moveDown();

      doc
        .fontSize(18)
        .text(
          `TOTAL GERAL: R$ ${totalGeral.toFixed(2)}`,
          {
            align: 'right'
          }
        );

      // ======================================
      // FINALIZAR PDF
      // ======================================

      doc.end();

      stream.on('finish', () => {

        res.download(filePath);

      });

    }
  );

});