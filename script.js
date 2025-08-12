document.addEventListener('DOMContentLoaded', () => {

    const apiUrl = 'https://api-mural.onrender.com/recados';
    const listaRecadosElement = document.getElementById('lista-recados');
    const btnOrdenar = document.getElementById('btn-ordenar');
    
    const btnAdicionar = document.getElementById('btn-adicionar');
    const formPopup = document.getElementById('form-popup');
    const formRecado = document.getElementById('form-recado');
    const autorInput = document.getElementById('autor');
    const mensagemInput = document.getElementById('mensagem');
    const btnFechar = document.getElementById('btn-fechar');

    let recadosCache = [];

    const buscarRecados = async () => {
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                console.error(`Erro de rede! Status: ${response.status}`);
                listaRecadosElement.innerHTML = '';
                return;
            }
            const dados = await response.json();
            recadosCache = dados;
            exibirRecados(recadosCache);
        } catch (error) {
            console.error("Falha ao carregar os recados:", error);
            listaRecadosElement.innerHTML = '';
        }
    };

    const exibirRecados = (recados) => {
        listaRecadosElement.innerHTML = '';

        if (recados.length === 0) {
            listaRecadosElement.innerHTML = '';
            return;
        }

        recados.forEach(recado => {
            const card = document.createElement('article');
            card.classList.add('post-it-card');
            
            const angle = Math.random() * 6 - 3;
            card.style.setProperty('--angle', angle);

            const dataFormatada = new Date(recado.data_criacao).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            card.innerHTML = `
                <h3>${recado.autor}</h3>
                <p>${recado.mensagem}</p>
                <small>Postado em: ${dataFormatada}</small>
            `;
            listaRecadosElement.appendChild(card);
        });
    };

    const ordenarPorAutor = () => {
        const recadosOrdenados = [...recadosCache].sort((a, b) => {
            const autorA = a.autor.toLowerCase();
            const autorB = b.autor.toLowerCase();
            if (autorA < autorB) return -1;
            if (autorA > autorB) return 1;
            return 0;
        });
        exibirRecados(recadosOrdenados);
    };

    const adicionarRecado = async (event) => {
        event.preventDefault();

        const autor = autorInput.value.trim();
        const mensagem = mensagemInput.value.trim();

        if (!autor || !mensagem) {
            alert("Por favor, preencha todos os campos.");
            return;
        }

        try {
            const novoRecado = { autor, mensagem };
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(novoRecado)
            });

            if (!response.ok) {
                console.error(`Falha ao adicionar o recado. Status: ${response.status}`);
                return;
            }

            autorInput.value = '';
            mensagemInput.value = '';
            formPopup.classList.add('hidden');

            buscarRecados();

        } catch (error) {
            console.error("Erro ao adicionar recado:", error);
        }
    };

    btnOrdenar.addEventListener('click', ordenarPorAutor);
    formRecado.addEventListener('submit', adicionarRecado);

    btnAdicionar.addEventListener('click', () => {
        formPopup.classList.remove('hidden');
    });

    btnFechar.addEventListener('click', () => {
        formPopup.classList.add('hidden');
    });

    formPopup.addEventListener('click', (e) => {
        if (e.target.id === 'form-popup') {
            formPopup.classList.add('hidden');
        }
    });

    buscarRecados();
});