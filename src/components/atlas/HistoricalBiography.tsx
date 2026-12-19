const FRANCISCO_DEL_RIO_ID = "L2SJ-QSH";

export function HistoricalBiography({ fsId }: { fsId?: string | undefined }) {
  if (fsId !== FRANCISCO_DEL_RIO_ID) return null;
  return (
    <section aria-labelledby="francisco-del-rio-bio" className="space-y-2 rounded-md border border-border bg-card p-3 text-sm">
      <h3 id="francisco-del-rio-bio" className="font-semibold text-foreground">Biografía de Francisco del Río</h3>
      <p>Maestro cantero del siglo XVI, vecino de San Miguel de Aras (Cantabria). En Valladolid colaboró con Rodrigo Gil de Hontañón en el monasterio de San Benito y en la iglesia de Santa María Magdalena. En 1570 se comprometió a construir el cuerpo y la torre de la Magdalena. También hizo la base de jaspe y alabastro de la estatua funeraria de Pedro de la Gasca.</p>
      <p>En El Escorial, él y Diego de Cisniega firmaron en 1577 el contrato de cantería de la torre sur de la basílica. Francisco también trabajó en el puente sobre el Duero entre Quintanilla y Olivares: ejecutó el arco de la ribera de Olivares.</p>
      <p className="text-muted-foreground">Murió hacia 1580. En 1582, su viuda, consignada como María Sánchez de Pierredonda, cobró el saldo de la obra funeraria en nombre de sus hijos Juan y María. Una escritura de 1596 recoge el apellido como Sáiz. La coincidencia de familia y lugar respalda la identificación; su fecha de nacimiento no está confirmada.</p>
      <ul className="space-y-1 text-xs">
        <li><a className="text-gold underline underline-offset-2" href="https://dialnet.unirioja.es/descarga/articulo/2801934.pdf#page=4" target="_blank" rel="noreferrer">La torre sur de El Escorial, pp. 490–491</a></li>
        <li><a className="text-gold underline underline-offset-2" href="https://uvadoc.uva.es/bitstream/handle/10324/10895/BSAA-1988-54-NoticiasSobreDesaparecidoColegioSanGabrielValladolid.pdf#page=4" target="_blank" rel="noreferrer">Obras en Valladolid, p. 348</a></li>
        <li><a className="text-gold underline underline-offset-2" href="https://centrodeestudiosmontaneses.com/wp-content/uploads/DOC_CEM/BIBLIOTECA/EDICION_CEM/los_maestros_canteros_de_trasmiera_1935.pdf#page=160" target="_blank" rel="noreferrer">Los maestros canteros de Trasmiera, pp. 161–163</a></li>
        <li><a className="text-gold underline underline-offset-2" href="https://es.scribd.com/document/402048450/el-viejo-hogar-i3-pdf" target="_blank" rel="noreferrer">Escritura de 1596: AHPC, Protocolos, leg. 1096, f. 225</a></li>
      </ul>
    </section>
  );
}
