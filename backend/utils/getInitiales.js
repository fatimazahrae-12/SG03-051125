function getInitiales(nomComplet) {
    if (!nomComplet || typeof nomComplet !== 'string') return '';

    const mots = nomComplet.trim().split(' ').filter(Boolean);
    if (mots.length === 0) return '';

    const initiales = mots.length === 1
        ? mots[0][0].toUpperCase()
        : mots[0][0].toUpperCase() + mots[mots.length - 1][0].toUpperCase();


    return initiales;
}

module.exports = getInitiales;