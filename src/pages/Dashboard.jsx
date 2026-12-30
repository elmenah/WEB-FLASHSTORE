import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../supabaseCliente";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowDownUp,
  Bot,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  CreditCard,
  Download,
  ExternalLink,
  Gift,
  Info,
  LayoutDashboard,
  LoaderCircle,
  MoreHorizontal,
  Package,
  PackageCheck,
  RefreshCw,
  RotateCw,
  ScanLine,
  Search,
  Send,
  Settings2,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Users,
  Wallet,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import "./Dashboard.css";

const Dashboard = () => {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  // Estados para paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [refreshingDashboard, setRefreshingDashboard] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [giftSearch, setGiftSearch] = useState("");
  const [friendSearch, setFriendSearch] = useState("");
  const pedidosPorPagina = 20;

  // Estados para selección múltiple
  const [pedidosSeleccionados, setPedidosSeleccionados] = useState(new Set());
  const [seleccionarTodos, setSeleccionarTodos] = useState(false);

  // Estados para filtros
  const [filtros, setFiltros] = useState({
    cliente: "",
    productos: "",
    estado: "todos",
    entregado: "todos",
    fechaDesde: "",
    fechaHasta: "",
  });

  // Estados para ordenamiento
  const [ordenamiento, setOrdenamiento] = useState({
    campo: "created_at",
    direccion: "desc",
  });

  const [tabActivo, setTabActivo] = useState("pedidos");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tabActivo]);

  // Bot states
  const [botStats, setBotStats] = useState([]);
  const [botLoading, setBotLoading] = useState(false);
  const [botMsg, setBotMsg] = useState("");
  const [pavosInput, setPavosInput] = useState({});
  const [friendInput, setFriendInput] = useState("");
  const [friendResult, setFriendResult] = useState(null);
  const [friendLoading, setFriendLoading] = useState(false);
  const [slotsInput, setSlotsInput] = useState({});
  const [tabComando, setTabComando] = useState("herramientas");
  const [selectedBotId, setSelectedBotId] = useState("");
  const [tiendaItems, setTiendaItems] = useState([]);
  const [tiendaLoading, setTiendaLoading] = useState(false);
  const [tiendaBusqueda, setTiendaBusqueda] = useState("");
  const [friendsList, setFriendsList] = useState([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [regaloEpicName, setRegaloEpicName] = useState("");
  const [regaloSelectedItem, setRegaloSelectedItem] = useState(null);
  const [regaloLoading, setRegaloLoading] = useState(false);
  const [giftHistory, setGiftHistory] = useState([]);
  const [pendingGifts, setPendingGifts] = useState([]);
  const [historialLoading, setHistorialLoading] = useState(false);
  const [pendientesLoading, setPendientesLoading] = useState(false);
  const [sendingItemId, setSendingItemId] = useState(null);
  const pendingGiftRequest = useRef(false);
  const [marcarFechaItem, setMarcarFechaItem] = useState(null);
  const [marcarFechaValue, setMarcarFechaValue] = useState("");

  const [pavosGastados, setPavosGastados] = useState({
    total_pavos_gastados: 0,
    total_pedidos_entregados: 0,
    pavos_base_inicial: 0,
    fecha_ultima_actualizacion: null,
  });

  const [ingresosTotales, setIngresosTotales] = useState({
    total_ingresos: 0,
    total_pedidos_pagados: 0,
    ingresos_base_inicial: 0, // ✅ Agregar base inicial
    fecha_ultima_actualizacion: null,
  });

  const CLP = new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
  });

  const BACKEND = "https://backendflash.onrender.com";

  const getAdminToken = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token || "";
  };

  const botFetch = async (path, options = {}) => {
    const token = await getAdminToken();
    const res = await fetch(`${BACKEND}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-admin-token": token,
        ...(options.headers || {}),
      },
    });
    return res.json();
  };

  const cargarBotStats = async () => {
    setBotLoading(true);
    try {
      const data = await botFetch("/api/bot/stats");
      if (!Array.isArray(data))
        throw new Error(
          data.error || "Respuesta inválida del administrador de bots",
        );
      const stats = data;
      setBotStats(stats);
      if (stats.length > 0) {
        setSelectedBotId((prev) =>
          stats.some((bot) => bot.account_id === prev)
            ? prev
            : stats[0].account_id,
        );
      }
    } catch (e) {
      setBotMsg(`No se pudieron consultar las cuentas: ${e.message}`);
    } finally {
      setBotLoading(false);
    }
  };

  const refreshBalances = async () => {
    setBotLoading(true);
    setBotMsg("");
    try {
      const data = await botFetch("/api/bot/refresh-balances", {
        method: "POST",
      });
      if (data.error) throw new Error(data.error);
      setBotMsg("Saldos actualizados");
      cargarBotStats();
    } catch (e) {
      setBotMsg("Error actualizando saldos");
    } finally {
      setBotLoading(false);
    }
  };

  const reactivarBot = async (accountId, nombre) => {
    if (!confirm(`¿Reactivar bot ${nombre}?`)) return;
    try {
      await botFetch(`/api/bot/reactivar/${accountId}`, { method: "POST" });
      setBotMsg(`${nombre} reactivado`);
      cargarBotStats();
    } catch (e) {
      setBotMsg("Error reactivando bot");
    }
  };

  const verificarAmigo = async () => {
    if (!friendInput.trim()) {
      setBotMsg("Ingresa un nombre de usuario");
      return;
    }
    setFriendLoading(true);
    setFriendResult(null);
    setBotMsg("");
    try {
      const data = await botFetch(
        `/api/bot/es-amigo/${encodeURIComponent(friendInput.trim())}`,
      );
      setFriendResult(data);
    } catch (e) {
      setBotMsg("Error verificando amistad");
    } finally {
      setFriendLoading(false);
    }
  };

  const agregarAmigo = async () => {
    if (!friendInput.trim()) {
      setBotMsg("Ingresa un nombre de usuario");
      return;
    }
    setBotMsg("");
    try {
      const data = await botFetch("/api/bot/agregar", {
        method: "POST",
        body: JSON.stringify({ epic_name: friendInput.trim() }),
      });
      setBotMsg(data?.message || "Solicitud programada");
    } catch (e) {
      setBotMsg("Error enviando solicitud");
    }
  };

  const sincronizarGifts = async (accountId, nombre) => {
    setBotMsg("");
    try {
      const data = await botFetch(`/api/bot/sync-gifts/${accountId}`, {
        method: "POST",
      });
      if (data.error) {
        setBotMsg(`${nombre}: ${data.error}`);
      } else {
        setBotMsg(
          `${nombre}: sincronizado — ${data.gifts_today} usado(s) hoy, ${data.gifts_remaining} disponibles`,
        );
        cargarBotStats();
      }
    } catch (e) {
      setBotMsg("Error sincronizando historial de gifts");
    }
  };

  const ajustarSlots = async (accountId, nombre) => {
    const slots = slotsInput[accountId];
    if (slots === undefined || slots === "") {
      setBotMsg("Selecciona un valor");
      return;
    }
    try {
      await botFetch(`/api/bot/set-slots/${accountId}`, {
        method: "POST",
        body: JSON.stringify({ slots_usados: parseInt(slots) }),
      });
      setBotMsg(`${nombre}: slots ajustados a ${slots} usados hoy`);
      cargarBotStats();
    } catch (e) {
      setBotMsg("Error ajustando slots");
    }
  };

  const setPavos = async (accountId, nombre) => {
    const pavos = parseInt(pavosInput[accountId]);
    if (!Number.isInteger(pavos) || pavos < 0) {
      setBotMsg("Ingresá un número válido");
      return;
    }
    try {
      await botFetch(`/api/bot/set-pavos/${accountId}`, {
        method: "POST",
        body: JSON.stringify({ pavos }),
      });
      setBotMsg(`${nombre}: saldo actualizado a ${pavos} V-Bucks`);
      cargarBotStats();
    } catch (e) {
      setBotMsg("Error actualizando saldo");
    }
  };

  const cargarTienda = async () => {
    setTiendaLoading(true);
    try {
      const data = await botFetch("/api/bot/tienda");
      setTiendaItems(data.items || []);
    } catch (e) {
      setBotMsg("Error cargando tienda");
    } finally {
      setTiendaLoading(false);
    }
  };

  const cargarAmigos = async (accountId) => {
    if (!accountId) return;
    setFriendsLoading(true);
    setFriendsList([]);
    try {
      const data = await botFetch(`/api/bot/friends/${accountId}`);
      setFriendsList(data.friends || []);
    } catch (e) {
      setBotMsg("Error cargando amigos");
    } finally {
      setFriendsLoading(false);
    }
  };

  const eliminarAmigo = async (accountId, epicName) => {
    if (!confirm(`¿Eliminar a ${epicName} de la lista de amigos?`)) return;
    try {
      const data = await botFetch(`/api/bot/remove-friend/${accountId}`, {
        method: "POST",
        body: JSON.stringify({ epic_name: epicName }),
      });
      setBotMsg(data.message || data.error || "Amigo eliminado");
      cargarAmigos(accountId);
    } catch (e) {
      setBotMsg("Error eliminando amigo");
    }
  };

  const enviarRegaloManual = async () => {
    if (!regaloEpicName.trim()) {
      setBotMsg("Ingresa el nombre Epic del destinatario");
      return;
    }
    if (!regaloSelectedItem) {
      setBotMsg("Selecciona un item de la tienda");
      return;
    }
    if (
      !confirm(
        `¿Enviar "${regaloSelectedItem.nombre}" a ${regaloEpicName.trim()}?`,
      )
    )
      return;
    setRegaloLoading(true);
    setBotMsg("");
    try {
      const data = await botFetch("/api/bot/regalar", {
        method: "POST",
        body: JSON.stringify({
          epic_name: regaloEpicName.trim(),
          offer_id: regaloSelectedItem.offer_id,
          price_vbucks: regaloSelectedItem.precio_vbucks,
          nombre_producto: regaloSelectedItem.nombre,
        }),
      });
      setBotMsg(data.message || data.error || "Solicitud enviada");
      if (data.success || data.gift_sent) {
        setRegaloEpicName("");
        setRegaloSelectedItem(null);
        const botNombre = botStats.find(
          (b) => b.account_id === selectedBotId,
        )?.display_name;
        await sincronizarGifts(selectedBotId, botNombre);
        await Promise.all([cargarBotStats(), cargarHistorialGifts()]);
        if (data.gift_sent && !data.delivery_recorded) setBotMsg(data.error);
      }
    } catch (e) {
      setBotMsg("Error enviando regalo");
    } finally {
      setRegaloLoading(false);
    }
  };

  const enviarRegaloDesdePendiente = async (item) => {
    if (pendingGiftRequest.current) return;
    const epicName = item.pedidos?.username_fortnite;
    if (!epicName || !item.offer_id) {
      setBotMsg("Este item no tiene usuario Fortnite u offer_id");
      return;
    }
    if (!confirm(`¿Enviar "${item.nombre_producto}" a ${epicName}?`)) return;
    pendingGiftRequest.current = true;
    setSendingItemId(String(item.id));
    setBotMsg("");
    try {
      const data = await botFetch("/api/bot/regalar", {
        method: "POST",
        body: JSON.stringify({
          epic_name: epicName,
          offer_id: item.offer_id,
          price_vbucks: item.pavos || 0,
          item_id: String(item.id),
        }),
      });
      if (data.success || data.already_delivered) {
        cargarPedidos();
        setPendingGifts((current) =>
          current.filter((pending) => String(pending.id) !== String(item.id)),
        );
        setBotMsg(
          data.already_delivered
            ? "Este ítem ya estaba registrado como entregado"
            : `✓ Regalo enviado a ${epicName}: ${item.nombre_producto}`,
        );
        const botNombrePend = botStats.find(
          (b) => b.account_id === selectedBotId,
        )?.display_name;
        await Promise.all([
          cargarPendientes(),
          cargarHistorialGifts(),
          cargarBotStats(),
          sincronizarGifts(selectedBotId, botNombrePend),
        ]);
      } else {
        setBotMsg(`Error: ${data.error}`);
      }
    } catch (e) {
      setBotMsg("Error enviando regalo");
    } finally {
      pendingGiftRequest.current = false;
      setSendingItemId(null);
    }
  };

  const abrirMarcarFecha = (item) => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setMarcarFechaItem(item);
    setMarcarFechaValue(local);
  };

  const confirmarMarcarEntregado = async () => {
    if (!marcarFechaItem) return;
    try {
      const deliveredAt = marcarFechaValue
        ? new Date(marcarFechaValue).toISOString()
        : new Date().toISOString();
      // Se hace vía backend (service key) para evitar que RLS bloquee el update.
      const data = await botFetch("/api/pedidos/marcar-entregado", {
        method: "POST",
        body: JSON.stringify({
          item_id: marcarFechaItem.id,
          delivered_at: deliveredAt,
        }),
      });
      if (!data?.success) {
        setBotMsg(
          `Error: ${data?.error || "no se pudo marcar como entregado"}`,
        );
        return;
      }
      setPendingGifts((current) =>
        current.filter(
          (item) => String(item.id) !== String(marcarFechaItem.id),
        ),
      );
      setBotMsg(`✓ Marcado como entregado: ${marcarFechaItem.nombre_producto}`);
      setMarcarFechaItem(null);
      await Promise.all([
        cargarPendientes(),
        cargarHistorialGifts(),
        cargarPedidos(),
      ]);
    } catch (e) {
      setBotMsg("Error al marcar como entregado");
    }
  };

  const cargarHistorialGifts = async () => {
    setHistorialLoading(true);
    try {
      const data = await botFetch("/api/bot/history");
      if (data.error) throw new Error(data.error);
      if (!Array.isArray(data.history)) throw new Error("Respuesta de historial inválida");
      setGiftHistory(data.history);
    } catch (e) {
      console.error("Error cargando historial:", e);
      setBotMsg(`No se pudo actualizar el historial: ${e.message}`);
    } finally {
      setHistorialLoading(false);
    }
  };

  const cargarPendientes = async () => {
    setPendientesLoading(true);
    try {
      const { data, error } = await supabase
        .from("pedido_items")
        .select(
          "id, nombre_producto, bot_gift_attempts, offer_id, pavos, pedidos!inner(id, username_fortnite, estado)",
        )
        .or("entregado.eq.false,entregado.is.null")
        .not("offer_id", "is", null)
        .eq("pedidos.estado", "Pagado");
      if (error) throw error;
      setPendingGifts(data || []);
    } catch (e) {
      console.error("Error cargando pendientes:", e);
      setBotMsg(`No se pudo actualizar la lista de pendientes: ${e.message}`);
    } finally {
      setPendientesLoading(false);
    }
  };

  useEffect(() => {
    if (tabComando === "amigos" && selectedBotId) cargarAmigos(selectedBotId);
    if (tabComando === "tienda" && tiendaItems.length === 0) cargarTienda();
    if (tabComando === "herramientas" && tiendaItems.length === 0)
      cargarTienda();
    if (tabComando === "historial") cargarHistorialGifts();
    if (tabComando === "pendientes") cargarPendientes();
  }, [tabComando, selectedBotId]);

  useEffect(() => {
    if (
      tabActivo !== "bot" ||
      !isAdmin ||
      !["historial", "pendientes"].includes(tabComando)
    )
      return;
    const interval = setInterval(() => {
      if (!pendingGiftRequest.current) {
        cargarPendientes();
        cargarHistorialGifts();
      }
    }, 30_000);
    return () => clearInterval(interval);
  }, [tabActivo, isAdmin, tabComando]);

  useEffect(() => {
    if (tabActivo === "bot" && isAdmin) cargarBotStats();
  }, [tabActivo, isAdmin]);

  // Verificar si el usuario es administrador
  useEffect(() => {
    const verificarAdmin = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          navigate("/login");
          return;
        }

        // Verifica si el correo coincide con el del admin
        const correoAdmin = "menanicolas161@gmail.com";
        if (user.email !== correoAdmin) {
          alert("No tienes permisos de administrador");
          navigate("/");
          return;
        }

        setIsAdmin(true);
      } catch (error) {
        console.error("Error verificando admin:", error);
        navigate("/");
      }
    };

    verificarAdmin();
  }, [navigate]);

  // Cargar pedidos
  useEffect(() => {
    if (isAdmin) {
      cargarPedidos();
      cargarPavosGastados();
      cargarIngresosTotales();
      cargarBotStats();
      cargarPendientes();
      cargarHistorialGifts();
    }
  }, [isAdmin]);

  const cargarPedidos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("pedidos")
        .select(
          `
          *,
          pedido_items (
            id,
            nombre_producto,
            precio_unitario,
            cantidad,
            imagen_url,
            pavos,
            offer_id,
            entregado,
            delivered_at
          )
        `,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPedidos(data || []);
    } catch (error) {
      console.error("Error cargando pedidos:", error);
      alert("Error al cargar los pedidos");
    } finally {
      setLoading(false);
    }
  };

  // Nueva función para cargar pavos gastados
  const cargarPavosGastados = async () => {
    try {
      const { data, error } = await supabase
        .from("pavos_gastados")
        .select("*")
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle(); // ✅ Cambiar .single() por .maybeSingle()

      if (error && error.code !== "PGRST116") {
        console.error("Error cargando pavos gastados:", error);
        return;
      }

      if (data) {
        setPavosGastados(data);
      }
    } catch (error) {
      console.error("Error cargando pavos gastados:", error);
    }
  };

  // Nueva función para cargar ingresos totales
  const cargarIngresosTotales = async () => {
    try {
      const { data, error } = await supabase
        .from("ingresos_totales")
        .select("*")
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle(); // ✅ Cambiar .single() por .maybeSingle()

      if (error && error.code !== "PGRST116") {
        console.error("Error cargando ingresos totales:", error);
        return;
      }

      if (data) {
        setIngresosTotales(data);
      }
    } catch (error) {
      console.error("Error cargando ingresos totales:", error);
    }
  };

  const cambiarEstadoPedido = async (pedidoId, nuevoEstado) => {
    try {
      const { error } = await supabase
        .from("pedidos")
        .update({ estado: nuevoEstado })
        .eq("id", pedidoId);

      if (error) throw error;

      setPedidos((prev) =>
        prev.map((pedido) =>
          pedido.id === pedidoId ? { ...pedido, estado: nuevoEstado } : pedido,
        ),
      );

      // ✅ Recargar ingresos después de cambiar estado
      setTimeout(() => {
        cargarIngresosTotales();
      }, 1000);
    } catch (error) {
      console.error("Error actualizando estado:", error);
      alert("Error al actualizar el estado");
    }
  };

  const cambiarEntregado = async (pedidoId, entregado) => {
    try {
      const { error } = await supabase
        .from("pedidos")
        .update({ entregado: entregado === "si" })
        .eq("id", pedidoId);

      if (error) throw error;

      setPedidos((prev) =>
        prev.map((pedido) =>
          pedido.id === pedidoId
            ? { ...pedido, entregado: entregado === "si" }
            : pedido,
        ),
      );

      // ✅ Recargar pavos gastados después de cambiar entregado
      setTimeout(() => {
        cargarPavosGastados();
      }, 1000);
    } catch (error) {
      console.error("Error actualizando entrega:", error);
      alert("Error al actualizar el estado de entrega");
    }
  };

  // ✅ Función para actualizar pavos basándose en precios
  const actualizarPavosExistentes = async () => {
    if (
      !confirm(
        "¿Estás seguro de que quieres actualizar los pavos de todos los pedidos existentes basándose en los precios?",
      )
    )
      return;

    try {
      setLoading(true);

      // Actualizar pavos usando la fórmula precio / 4.4
      const { error } = await supabase.rpc("actualizar_pavos_pedidos");

      if (error) throw error;

      alert("Pavos actualizados correctamente");
      await cargarPedidos();
    } catch (error) {
      console.error("Error actualizando pavos:", error);
      alert(`Error al actualizar pavos: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const eliminarPedido = async (pedidoId) => {
    if (
      !confirm(
        "¿Estás seguro de que quieres eliminar este pedido? Esta acción no se puede deshacer.",
      )
    )
      return;

    try {
      const { error: errorItems } = await supabase
        .from("pedido_items")
        .delete()
        .eq("pedido_id", pedidoId);

      if (errorItems) throw errorItems;

      const { error: errorPedido } = await supabase
        .from("pedidos")
        .delete()
        .eq("id", pedidoId);

      if (errorPedido) throw errorPedido;

      setPedidos((prev) => prev.filter((pedido) => pedido.id !== pedidoId));
      alert("Pedido eliminado correctamente");
    } catch (error) {
      console.error("Error eliminando pedido:", error);
      alert(`Error al eliminar el pedido: ${error.message}`);
    }
  };

  const eliminarPedidosSeleccionados = async () => {
    if (pedidosSeleccionados.size === 0) {
      alert("No has seleccionado ningún pedido");
      return;
    }

    if (
      !confirm(
        `¿Estás seguro de que quieres eliminar ${pedidosSeleccionados.size} pedido(s)? Esta acción no se puede deshacer.`,
      )
    )
      return;

    try {
      const pedidosIds = Array.from(pedidosSeleccionados);

      const { error: errorItems } = await supabase
        .from("pedido_items")
        .delete()
        .in("pedido_id", pedidosIds);

      if (errorItems) throw errorItems;

      const { error: errorPedidos } = await supabase
        .from("pedidos")
        .delete()
        .in("id", pedidosIds);

      if (errorPedidos) throw errorPedidos;

      setPedidos((prev) =>
        prev.filter((pedido) => !pedidosSeleccionados.has(pedido.id)),
      );
      setPedidosSeleccionados(new Set());
      setSeleccionarTodos(false);

      alert(`${pedidosIds.length} pedido(s) eliminado(s) correctamente`);
    } catch (error) {
      console.error("Error eliminando pedidos:", error);
      alert(`Error al eliminar los pedidos: ${error.message}`);
    }
  };

  const manejarSeleccionPedido = (pedidoId) => {
    setPedidosSeleccionados((prev) => {
      const nuevaSeleccion = new Set(prev);
      if (nuevaSeleccion.has(pedidoId)) {
        nuevaSeleccion.delete(pedidoId);
      } else {
        nuevaSeleccion.add(pedidoId);
      }
      return nuevaSeleccion;
    });
  };

  const manejarSeleccionarTodos = () => {
    if (
      pedidosPaginados.length > 0 &&
      pedidosPaginados.every((order) => pedidosSeleccionados.has(order.id))
    ) {
      setPedidosSeleccionados(new Set());
    } else {
      setPedidosSeleccionados(new Set(pedidosPaginados.map((p) => p.id)));
    }
    setSeleccionarTodos(!seleccionarTodos);
  };

  const manejarOrdenamiento = (campo) => {
    setOrdenamiento((prev) => ({
      campo,
      direccion:
        prev.campo === campo && prev.direccion === "asc" ? "desc" : "asc",
    }));
  };

  const calcularTotal = (items) => {
    return (items || []).reduce(
      (total, item) =>
        total + Number(item.precio_unitario || 0) * Number(item.cantidad || 1),
      0,
    );
  };

  const calcularPavos = (items) => {
    return (items || []).reduce((total, item) => {
      // ✅ Excluir "1 Mes Fortnite Crew" del cálculo de pavos
      if (
        String(item.nombre_producto || "")
          .toLowerCase()
          .includes("fortnite crew")
      ) {
        return total;
      }
      return total + Number(item.pavos || 0);
    }, 0);
  };

  // Filtrar y ordenar pedidos
  const pedidosFiltrados = pedidos
    .filter((pedido) => {
      const cumpleFiltros =
        (String(pedido.id)
          .toLowerCase()
          .includes(filtros.cliente.toLowerCase()) ||
          String(pedido.correo || "")
            .toLowerCase()
            .includes(filtros.cliente.toLowerCase()) ||
          pedido.username_fortnite
            ?.toLowerCase()
            .includes(filtros.cliente.toLowerCase()) ||
          pedido.telefono
            ?.toLowerCase()
            .includes(filtros.cliente.toLowerCase())) && // ✅ Búsqueda por teléfono
        (!filtros.productos ||
          (pedido.pedido_items || []).some((item) =>
            String(item.nombre_producto || "")
              .toLowerCase()
              .includes(filtros.productos.toLowerCase()),
          )) &&
        (filtros.estado === "todos" ||
          String(pedido.estado || "").toLowerCase() ===
            filtros.estado.toLowerCase() ||
          // ✅ Incluir compatibilidad con "No Pagado"
          (filtros.estado === "pendiente de pago" &&
            isAwaitingPayment(pedido.estado))) &&
        (filtros.entregado === "todos" ||
          (filtros.entregado === "si" && orderIsDelivered(pedido)) ||
          (filtros.entregado === "no" && !orderIsDelivered(pedido))) &&
        (!filtros.fechaDesde ||
          dayKey(pedido.created_at) >= filtros.fechaDesde) &&
        (!filtros.fechaHasta ||
          dayKey(pedido.created_at) <= filtros.fechaHasta);

      return cumpleFiltros;
    })
    .sort((a, b) => {
      let valorA, valorB;

      switch (ordenamiento.campo) {
        case "cliente":
          valorA = a.correo;
          valorB = b.correo;
          break;
        case "productos":
          valorA = (a.pedido_items || [])
            .map((item) => item.nombre_producto)
            .join("");
          valorB = (b.pedido_items || [])
            .map((item) => item.nombre_producto)
            .join("");
          break;
        case "pavos":
          valorA = calcularPavos(a.pedido_items);
          valorB = calcularPavos(b.pedido_items);
          break;
        case "total":
          valorA = calcularTotal(a.pedido_items);
          valorB = calcularTotal(b.pedido_items);
          break;
        case "estado":
          valorA = a.estado;
          valorB = b.estado;
          break;
        case "created_at":
          valorA = new Date(a.created_at);
          valorB = new Date(b.created_at);
          break;
        default:
          valorA = a[ordenamiento.campo];
          valorB = b[ordenamiento.campo];
      }

      if (valorA < valorB) return ordenamiento.direccion === "asc" ? -1 : 1;
      if (valorA > valorB) return ordenamiento.direccion === "asc" ? 1 : -1;
      return 0;
    });

  // Paginación
  const totalPaginas = Math.ceil(pedidosFiltrados.length / pedidosPorPagina);
  const indiceInicio = (paginaActual - 1) * pedidosPorPagina;
  const indiceFin = indiceInicio + pedidosPorPagina;
  const pedidosPaginados = pedidosFiltrados.slice(indiceInicio, indiceFin);
  useEffect(() => {
    if (paginaActual > Math.max(1, totalPaginas))
      setPaginaActual(Math.max(1, totalPaginas));
  }, [paginaActual, totalPaginas]);

  const resumen = {
    total: pedidos.length,
    pagados: pedidos.filter((p) => p.estado === "Pagado").length,
    // ✅ Incluir ambos estados posibles para pendientes
    pendientes: pedidos.filter(
      (p) => p.estado === "Pendiente de pago" || p.estado === "No Pagado",
    ).length,
    entregados: pedidos.filter((p) => p.entregado).length,
    // ✅ Usar ingresos de la tabla dedicada
    ingresoTotal: ingresosTotales.total_ingresos,
    // ✅ Usar directamente el total_pavos_gastados que YA incluye la base inicial
    pavosEnviados: pavosGastados.total_pavos_gastados,
  };

  const recalcularPavosGastados = async () => {
    if (!confirm("¿Recalcular los pavos gastados totales?")) return;

    try {
      setLoading(true);
      const { error } = await supabase.rpc("recalcular_pavos_gastados");

      if (error) throw error;

      await cargarPavosGastados();
      alert("Pavos gastados recalculados correctamente");
    } catch (error) {
      console.error("Error recalculando pavos gastados:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const recalcularIngresosTotales = async () => {
    if (!confirm("¿Recalcular los ingresos totales?")) return;

    try {
      setLoading(true);
      const { error } = await supabase.rpc("recalcular_ingresos_totales");

      if (error) throw error;

      await cargarIngresosTotales();
      alert("Ingresos totales recalculados correctamente");
    } catch (error) {
      console.error("Error recalculando ingresos totales:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Función para cambiar la base inicial:
  const cambiarPavosBaseInicial = async () => {
    const nuevaBase = prompt(
      "Ingresa la cantidad de pavos base inicial:",
      pavosGastados.pavos_base_inicial || 72300,
    );

    if (nuevaBase === null) return; // Usuario canceló

    const baseNumerica = parseInt(nuevaBase);
    if (isNaN(baseNumerica) || baseNumerica < 0) {
      alert("Por favor ingresa un número válido");
      return;
    }

    if (
      !confirm(
        `¿Cambiar la base inicial a ${baseNumerica.toLocaleString()} pavos?`,
      )
    )
      return;

    try {
      setLoading(true);
      const { error } = await supabase.rpc("actualizar_pavos_base_inicial", {
        nueva_base: baseNumerica,
      });

      if (error) throw error;

      await cargarPavosGastados();
      alert(
        `Base inicial actualizada a ${baseNumerica.toLocaleString()} pavos`,
      );
    } catch (error) {
      console.error("Error actualizando base inicial:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Función para cambiar la base inicial de ingresos:
  const cambiarIngresosBaseInicial = async () => {
    const nuevaBase = prompt(
      "Ingresa la cantidad de ingresos base inicial:",
      ingresosTotales.ingresos_base_inicial || 245560,
    );

    if (nuevaBase === null) return; // Usuario canceló

    const baseNumerica = parseInt(nuevaBase);
    if (isNaN(baseNumerica) || baseNumerica < 0) {
      alert("Por favor ingresa un número válido");
      return;
    }

    if (
      !confirm(`¿Cambiar la base inicial a $${baseNumerica.toLocaleString()}?`)
    )
      return;

    try {
      setLoading(true);
      const { error } = await supabase.rpc("actualizar_ingresos_base_inicial", {
        nueva_base: baseNumerica,
      });

      if (error) throw error;

      await cargarIngresosTotales();
      alert(
        `Base inicial de ingresos actualizada a $${baseNumerica.toLocaleString()}`,
      );
    } catch (error) {
      console.error("Error actualizando base inicial de ingresos:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const selectedOrder = pedidos.find((order) => order.id === selectedOrderId);
  const selectedBot = botStats.find((bot) => bot.account_id === selectedBotId);
  const availableBots = botStats.filter((bot) => bot.online && !bot.is_pagado);
  const balance = botStats.reduce(
    (sum, bot) => sum + Number(bot.pavos || 0),
    0,
  );
  const availableSlots = availableBots.reduce(
    (sum, bot) => sum + Number(bot.gifts_remaining ?? 0),
    0,
  );
  const paidPending = pedidos.filter(
    (order) => order.estado === "Pagado" && !orderIsDelivered(order),
  );
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + index);
    const orders = pedidos.filter(
      (order) =>
        order.estado === "Pagado" && dayKey(order.created_at) === dayKey(date),
    );
    return {
      label: date.toLocaleDateString("es-CL", {
        weekday: "short",
        timeZone: "America/Santiago",
      }),
      total: orders.reduce(
        (sum, order) => sum + calcularTotal(order.pedido_items || []),
        0,
      ),
      count: orders.length,
    };
  });
  const weekTotal = week.reduce((sum, day) => sum + day.total, 0);
  const weekMax = Math.max(...week.map((day) => day.total), 1);
  const botViews = [
    {
      id: "pendientes",
      label: "Pendientes",
      icon: Clock3,
      count: pendingGifts.length,
    },
    { id: "historial", label: "Historial", icon: PackageCheck },
    { id: "herramientas", label: "Herramientas", icon: Wrench },
    { id: "tienda", label: "Tienda", icon: ShoppingBag },
    { id: "amigos", label: "Amigos", icon: Users },
  ];
  const catalog = tiendaItems.filter(
    (item) =>
      !tiendaBusqueda ||
      item.nombre.toLowerCase().includes(tiendaBusqueda.toLowerCase()),
  );
  const visiblePending = pendingGifts.filter((item) =>
    `${item.nombre_producto} ${item.pedidos?.username_fortnite || ""} ${item.pedidos?.id || ""}`
      .toLowerCase()
      .includes(giftSearch.toLowerCase()),
  );
  const visibleHistory = giftHistory.filter((item) =>
    `${item.nombre_producto} ${item.pedidos?.username_fortnite || ""} ${item.pedidos?.id || ""}`
      .toLowerCase()
      .includes(giftSearch.toLowerCase()),
  );
  const visibleFriends = friendsList.filter((friend) =>
    (friend.display_name || friend.id)
      .toLowerCase()
      .includes(friendSearch.toLowerCase()),
  );
  const updateFilter = (key, value) => {
    setFiltros((previous) => ({ ...previous, [key]: value }));
    setPaginaActual(1);
    setSeleccionarTodos(false);
  };
  const resetFilters = () => {
    setFiltros({
      cliente: "",
      productos: "",
      estado: "todos",
      entregado: "todos",
      fechaDesde: "",
      fechaHasta: "",
    });
    setPaginaActual(1);
  };
  const refreshDashboard = async () => {
    if (refreshingDashboard) return;
    setRefreshingDashboard(true);
    try {
      await Promise.all([
        cargarPedidos(),
        cargarPavosGastados(),
        cargarIngresosTotales(),
        cargarBotStats(),
        cargarPendientes(),
        cargarHistorialGifts(),
      ]);
      setLastRefresh(new Date());
    } finally {
      setRefreshingDashboard(false);
    }
  };
  const exportOrders = () => {
    const rows = [
      [
        "Pedido",
        "Cliente",
        "Usuario Epic",
        "Teléfono",
        "Estado",
        "Entrega",
        "Total CLP",
        "V-Bucks",
        "Fecha",
      ],
      ...pedidosFiltrados.map((order) => [
        order.id,
        order.correo,
        order.username_fortnite,
        order.telefono,
        order.estado,
        orderIsDelivered(order) ? "Entregado" : "Pendiente",
        calcularTotal(order.pedido_items || []),
        calcularPavos(order.pedido_items || []),
        order.created_at,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            let text = String(value ?? "");
            if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
            return `"${text.replace(/"/g, '""')}"`;
          })
          .join(";"),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `flashstore-pedidos-${dayKey(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1_000);
  };
  const retryPending = async () => {
    setScanLoading(true);
    try {
      const result = await botFetch("/api/bot/retry-pending", {
        method: "POST",
      });
      setBotMsg(result.message || result.error || "Escaneo solicitado");
    } catch {
      setBotMsg(
        "No se pudo iniciar el escaneo. Revisa la conexión con el backend.",
      );
    } finally {
      setScanLoading(false);
    }
  };

  if (!isAdmin || (loading && pedidos.length === 0)) {
    return (
      <div className="fs-admin fs-loading-screen" role="status">
        <div className="fs-loading-mark">
          <Zap fill="currentColor" />
        </div>
        <h1>Preparando tu panel</h1>
        <p>Consultando pedidos y entregas</p>
        <LoaderCircle className="fs-spin" />
      </div>
    );
  }

  return (
    <div className="fs-admin">
      <aside className="fs-sidebar">
        <a className="fs-logo" href="/">
          <span className="fs-logo-icon">
            <Zap fill="currentColor" />
          </span>
          <span>
            FLASHSTORE<small>Administración</small>
          </span>
        </a>
        <div className="fs-nav-label">Espacio de trabajo</div>
        <nav aria-label="Administración">
          <button
            className={tabActivo === "pedidos" ? "is-active" : ""}
            onClick={() => setTabActivo("pedidos")}
            aria-current={tabActivo === "pedidos" ? "page" : undefined}
          >
            <LayoutDashboard size={19} />
            Pedidos<span className="fs-nav-count">{resumen.total}</span>
          </button>
          <button
            className={tabActivo === "bot" ? "is-active" : ""}
            onClick={() => setTabActivo("bot")}
            aria-current={tabActivo === "bot" ? "page" : undefined}
          >
            <Bot size={20} />
            BotManager
            {botStats.some((bot) => bot.online) && (
              <span className="fs-live-dot" />
            )}
          </button>
        </nav>
        <div className="fs-sidebar-shortcuts">
          <div className="fs-nav-label">Accesos rápidos</div>
          <button
            onClick={() => {
              setTabActivo("bot");
              setTabComando("pendientes");
            }}
          >
            <Clock3 size={17} />
            Entregas pendientes<span>{pendingGifts.length}</span>
          </button>
          <button
            onClick={() => {
              setTabActivo("bot");
              setTabComando("historial");
            }}
          >
            <PackageCheck size={17} />
            Regalos enviados
          </button>
          <button onClick={() => setSettingsOpen(true)}>
            <Settings2 size={17} />
            Ajustes de métricas
          </button>
        </div>
        <div className="fs-sidebar-bottom">
          <div className="fs-sidebar-status">
            <Activity size={18} />
            <div>
              <strong>
                {botStats.filter((bot) => bot.online).length} de{" "}
                {botStats.length} bots conectados
              </strong>
              <small>{availableSlots} cupos de regalo disponibles</small>
            </div>
          </div>
          <a href="/shop">
            <ShoppingBag size={17} />
            Abrir tienda
            <ExternalLink size={14} />
          </a>
          <div className="fs-profile">
            <span>TF</span>
            <div>
              <strong>Tío Flashstore</strong>
              <small>Administrador</small>
            </div>
          </div>
        </div>
      </aside>

      <div className="fs-workspace">
        <header className="fs-topbar">
          <div>
            <span className="fs-breadcrumb">
              Administración <ChevronRight size={14} />
            </span>
            <strong>
              {tabActivo === "pedidos" ? "Pedidos" : "BotManager"}
            </strong>
          </div>
          <div className="fs-topbar-right">
            <span className="fs-date">
              {new Date().toLocaleDateString("es-CL", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "America/Santiago",
              })}
            </span>
            <span className="fs-avatar">TF</span>
          </div>
        </header>
        <main className="fs-content" id="dashboard-content">
          <div className="fs-page-heading">
            <div>
              <p className="fs-eyebrow">Tu operación, en un solo lugar</p>
              <h1>
                {tabActivo === "pedidos" ? "Gestión de pedidos" : "BotManager"}
              </h1>
              <p>
                {tabActivo === "pedidos"
                  ? "Controla tus ventas y sigue cada entrega."
                  : "Supervisa tus cuentas y gestiona los regalos de Fortnite."}
              </p>
            </div>
            <div className="fs-heading-actions">
              {lastRefresh && (
                <span className="fs-last-update">
                  Actualizado {formatTime(lastRefresh)}
                </span>
              )}
              <button
                className="fs-button"
                onClick={refreshDashboard}
                disabled={refreshingDashboard}
              >
                <RefreshCw
                  size={16}
                  className={refreshingDashboard ? "fs-spin" : ""}
                />
                Actualizar
              </button>
              {tabActivo === "pedidos" && (
                <button
                  className="fs-button fs-button-primary"
                  onClick={exportOrders}
                  disabled={!pedidosFiltrados.length}
                >
                  <Download size={16} />
                  Exportar CSV
                </button>
              )}
            </div>
          </div>

          {botMsg && (
            <div className="fs-notice" role="status">
              <Info size={19} />
              <span>{botMsg}</span>
              <button
                className="fs-icon-button"
                aria-label="Cerrar aviso"
                onClick={() => setBotMsg("")}
              >
                <X size={17} />
              </button>
            </div>
          )}

          {tabActivo === "pedidos" ? (
            <>
              <div className="fs-metrics">
                <Metric
                  icon={Wallet}
                  label="Ingresos acumulados"
                  value={CLP.format(resumen.ingresoTotal)}
                  detail="Total registrado en la tienda"
                  tone="yellow"
                />
                <Metric
                  icon={ShoppingBag}
                  label="Pedidos recibidos"
                  value={number(resumen.total)}
                  detail={`${resumen.pagados} con pago confirmado`}
                />
                <Metric
                  icon={Clock3}
                  label="Por entregar"
                  value={number(paidPending.length)}
                  detail="Pedidos pagados sin completar"
                  tone="orange"
                />
                <Metric
                  icon={PackageCheck}
                  label="V-Bucks enviados"
                  value={number(resumen.pavosEnviados)}
                  detail={`${pedidos.filter(orderIsDelivered).length} pedidos completados`}
                  tone="green"
                />
              </div>

              <div className="fs-overview-grid">
                <section className="fs-panel fs-revenue">
                  <div className="fs-section-heading">
                    <div>
                      <h2>Ventas de los últimos 7 días</h2>
                      <p>Importe de pedidos con pago confirmado</p>
                    </div>
                    <span className="fs-tag">CLP</span>
                  </div>
                  <div className="fs-revenue-body">
                    <div className="fs-revenue-value">
                      <strong>{CLP.format(weekTotal)}</strong>
                      <span>
                        {week.reduce((sum, day) => sum + day.count, 0)} pedidos
                        pagados
                      </span>
                      <div className="fs-chart-key">
                        <i />
                        Ingresos por fecha del pedido
                      </div>
                    </div>
                    <div
                      className="fs-chart"
                      role="img"
                      aria-label={week
                        .map((day) => `${day.label}: ${CLP.format(day.total)}`)
                        .join(". ")}
                    >
                      {week.map((day, index) => (
                        <div
                          key={index}
                          className="fs-chart-column"
                          title={`${day.label}: ${CLP.format(day.total)}`}
                        >
                          <div
                            className={`fs-chart-bar ${index === 6 ? "is-today" : ""}`}
                            style={{
                              height: `${day.total ? Math.max(5, (day.total / weekMax) * 100) : 2}%`,
                            }}
                          />
                          <span>{day.label.replace(".", "")}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
                <section className="fs-panel fs-order-overview">
                  <div className="fs-section-heading">
                    <h2>Estado de la operación</h2>
                    <Activity size={18} />
                  </div>
                  {[
                    {
                      label: "Pagados por entregar",
                      value: paidPending.length,
                      icon: Package,
                      tone: "yellow",
                      action: () => {
                        updateFilter("estado", "pagado");
                        updateFilter("entregado", "no");
                      },
                    },
                    {
                      label: "Esperando pago",
                      value: pedidos.filter((order) =>
                        isAwaitingPayment(order.estado),
                      ).length,
                      icon: CreditCard,
                      tone: "orange",
                      action: () => {
                        resetFilters();
                        setFiltros((previous) => ({
                          ...previous,
                          estado: "pendiente de pago",
                        }));
                      },
                    },
                    {
                      label: "Entregados",
                      value: pedidos.filter(orderIsDelivered).length,
                      icon: CheckCircle2,
                      tone: "green",
                      action: () => {
                        resetFilters();
                        setFiltros((previous) => ({
                          ...previous,
                          entregado: "si",
                        }));
                      },
                    },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={item.action}
                      className="fs-operation-row"
                    >
                      <span className={`fs-operation-icon tone-${item.tone}`}>
                        <item.icon size={17} />
                      </span>
                      <span>{item.label}</span>
                      <strong>{number(item.value)}</strong>
                      <ChevronRight size={15} />
                    </button>
                  ))}
                </section>
              </div>

              <section className="fs-panel fs-orders-panel" aria-busy={loading}>
                <div className="fs-section-heading fs-orders-heading">
                  <div>
                    <h2>
                      Todos los pedidos{" "}
                      <span className="fs-tag">{pedidosFiltrados.length}</span>
                    </h2>
                    <p>
                      Consulta el detalle para gestionar el pago y la entrega.
                    </p>
                  </div>
                  <button
                    className={`fs-button ${showFilters ? "is-selected" : ""}`}
                    onClick={() => setShowFilters(!showFilters)}
                    aria-expanded={showFilters}
                  >
                    <SlidersHorizontal size={16} />
                    Filtros
                  </button>
                </div>
                <div className="fs-order-toolbar">
                  <div className="fs-filter-tabs" aria-label="Filtrar pedidos">
                    {[
                      { label: "Todos", state: "todos", delivered: "todos" },
                      {
                        label: "Por entregar",
                        state: "pagado",
                        delivered: "no",
                      },
                      {
                        label: "Sin pagar",
                        state: "pendiente de pago",
                        delivered: "todos",
                      },
                      { label: "Entregados", state: "todos", delivered: "si" },
                    ].map((tab) => (
                      <button
                        key={tab.label}
                        className={
                          filtros.estado === tab.state &&
                          filtros.entregado === tab.delivered
                            ? "is-active"
                            : ""
                        }
                        onClick={() => {
                          updateFilter("estado", tab.state);
                          updateFilter("entregado", tab.delivered);
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <label className="fs-search">
                    <Search size={17} />
                    <input
                      aria-label="Buscar pedidos"
                      placeholder="Buscar cliente, Epic o ID…"
                      value={filtros.cliente}
                      onChange={(event) =>
                        updateFilter("cliente", event.target.value)
                      }
                    />
                  </label>
                </div>
                {showFilters && (
                  <div className="fs-expanded-filters">
                    <label>
                      Producto
                      <input
                        value={filtros.productos}
                        onChange={(event) =>
                          updateFilter("productos", event.target.value)
                        }
                        placeholder="Nombre del producto"
                      />
                    </label>
                    <label>
                      Estado de pago
                      <select
                        value={filtros.estado}
                        onChange={(event) =>
                          updateFilter("estado", event.target.value)
                        }
                      >
                        <option value="todos">Todos los estados</option>
                        <option value="pagado">Pagado</option>
                        <option value="pendiente de pago">
                          Esperando pago
                        </option>
                        <option value="rechazado">Rechazado</option>
                        <option value="anulado">Anulado</option>
                      </select>
                    </label>
                    <label>
                      Desde
                      <input
                        type="date"
                        value={filtros.fechaDesde}
                        onChange={(event) =>
                          updateFilter("fechaDesde", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Hasta
                      <input
                        type="date"
                        value={filtros.fechaHasta}
                        onChange={(event) =>
                          updateFilter("fechaHasta", event.target.value)
                        }
                      />
                    </label>
                    <button className="fs-button" onClick={resetFilters}>
                      Limpiar filtros
                    </button>
                  </div>
                )}
                {pedidosSeleccionados.size > 0 && (
                  <div className="fs-bulk-bar">
                    <span>
                      {pedidosSeleccionados.size} pedidos seleccionados
                    </span>
                    <button
                      className="fs-button fs-button-danger"
                      onClick={eliminarPedidosSeleccionados}
                    >
                      <Trash2 size={15} />
                      Eliminar seleccionados
                    </button>
                    <button
                      className="fs-icon-button"
                      onClick={() => {
                        setPedidosSeleccionados(new Set());
                        setSeleccionarTodos(false);
                      }}
                      aria-label="Quitar selección"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
                <div className="fs-table-scroll">
                  <table className="fs-table">
                    <thead>
                      <tr>
                        <th className="fs-checkbox-cell">
                          <input
                            type="checkbox"
                            aria-label="Seleccionar pedidos de esta página"
                            checked={
                              pedidosPaginados.length > 0 &&
                              pedidosPaginados.every((order) =>
                                pedidosSeleccionados.has(order.id),
                              )
                            }
                            onChange={manejarSeleccionarTodos}
                          />
                        </th>
                        <th>
                          <button
                            onClick={() => manejarOrdenamiento("created_at")}
                          >
                            Pedido
                            <ArrowDownUp size={13} />
                          </button>
                        </th>
                        <th>
                          <button
                            onClick={() => manejarOrdenamiento("cliente")}
                          >
                            Cliente
                            <ArrowDownUp size={13} />
                          </button>
                        </th>
                        <th>Productos</th>
                        <th>
                          <button onClick={() => manejarOrdenamiento("total")}>
                            Total
                            <ArrowDownUp size={13} />
                          </button>
                        </th>
                        <th>Pago</th>
                        <th>Entrega</th>
                        <th>
                          <span className="fs-sr-only">Acciones</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pedidosPaginados.map((order) => (
                        <tr
                          key={order.id}
                          className={
                            pedidosSeleccionados.has(order.id)
                              ? "is-checked"
                              : ""
                          }
                        >
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Seleccionar pedido ${order.id}`}
                              checked={pedidosSeleccionados.has(order.id)}
                              onChange={() => manejarSeleccionPedido(order.id)}
                            />
                          </td>
                          <td>
                            <button
                              className="fs-order-id"
                              onClick={() => setSelectedOrderId(order.id)}
                            >
                              #{order.id.slice(0, 8).toUpperCase()}
                            </button>
                            <small>{formatDate(order.created_at)}</small>
                          </td>
                          <td>
                            <div className="fs-customer">
                              <span className="fs-customer-avatar">
                                {String(
                                  order.username_fortnite ||
                                    order.correo ||
                                    "?",
                                )
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </span>
                              <div>
                                <strong>
                                  {order.username_fortnite ||
                                    "Sin usuario Epic"}
                                </strong>
                                <small>{order.correo || "Sin correo"}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <strong className="fs-product-name">
                              {order.pedido_items?.[0]?.nombre_producto ||
                                "Sin productos"}
                            </strong>
                            <small>
                              {order.pedido_items?.length > 1
                                ? `+${order.pedido_items.length - 1} producto(s) más`
                                : `${order.pedido_items?.[0]?.cantidad || 1} unidad(es)`}
                            </small>
                          </td>
                          <td>
                            <strong className="fs-amount">
                              {CLP.format(
                                calcularTotal(order.pedido_items || []),
                              )}
                            </strong>
                            <small>
                              {number(calcularPavos(order.pedido_items || []))}{" "}
                              V-Bucks
                            </small>
                          </td>
                          <td>
                            <StatusBadge state={order.estado} />
                          </td>
                          <td>
                            <span
                              className={`fs-badge ${orderIsDelivered(order) ? "tone-green" : "tone-muted"}`}
                            >
                              {orderIsDelivered(order) ? (
                                <Check size={13} />
                              ) : (
                                <Clock3 size={13} />
                              )}
                              {orderIsDelivered(order)
                                ? "Entregado"
                                : "Pendiente"}
                            </span>
                          </td>
                          <td>
                            <button
                              className="fs-icon-button"
                              aria-label={`Ver detalle del pedido ${order.id}`}
                              onClick={() => setSelectedOrderId(order.id)}
                            >
                              <MoreHorizontal size={20} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!pedidosPaginados.length && (
                  <EmptyState
                    icon={Search}
                    title="No encontramos pedidos"
                    description="Prueba otra búsqueda o limpia los filtros."
                    action={
                      <button className="fs-button" onClick={resetFilters}>
                        Limpiar filtros
                      </button>
                    }
                  />
                )}
                <div className="fs-pagination">
                  <span>
                    {pedidosFiltrados.length ? indiceInicio + 1 : 0}–
                    {Math.min(indiceFin, pedidosFiltrados.length)} de{" "}
                    {pedidosFiltrados.length} pedidos
                  </span>
                  <div>
                    <button
                      className="fs-icon-button"
                      aria-label="Página anterior"
                      disabled={paginaActual <= 1}
                      onClick={() =>
                        setPaginaActual((page) => Math.max(1, page - 1))
                      }
                    >
                      <ChevronLeft size={17} />
                    </button>
                    <span>
                      Página {paginaActual} de {Math.max(totalPaginas, 1)}
                    </span>
                    <button
                      className="fs-icon-button"
                      aria-label="Página siguiente"
                      disabled={paginaActual >= totalPaginas}
                      onClick={() =>
                        setPaginaActual((page) =>
                          Math.min(totalPaginas, page + 1),
                        )
                      }
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <>
              <div className="fs-metrics">
                <Metric
                  icon={Bot}
                  label="Bots conectados"
                  value={`${botStats.filter((bot) => bot.online).length} / ${botStats.length}`}
                  detail={`${availableBots.length} habilitados para enviar`}
                  tone="green"
                />
                <Metric
                  icon={Wallet}
                  label="Saldo de las cuentas"
                  value={number(balance)}
                  detail="V-Bucks registrados"
                  tone="yellow"
                />
                <Metric
                  icon={Gift}
                  label="Cupos disponibles"
                  value={number(availableSlots)}
                  detail="En bots conectados y habilitados"
                />
                <Metric
                  icon={Clock3}
                  label="Regalos pendientes"
                  value={number(pendingGifts.length)}
                  detail={`${pendingGifts.filter((item) => Number(item.bot_gift_attempts) >= 5).length} requieren revisión`}
                  tone="orange"
                />
              </div>
              <div className="fs-fleet-heading">
                <div>
                  <h2>Tus cuentas</h2>
                  <p>
                    Selecciona una cuenta para administrar saldo y amistades.
                  </p>
                </div>
                <div className="fs-inline-actions">
                  <button
                    className="fs-button"
                    onClick={refreshBalances}
                    disabled={botLoading}
                  >
                    <RefreshCw size={15} />
                    Sincronizar saldos
                  </button>
                  <button
                    className="fs-button"
                    onClick={async () => {
                      if (!confirm("¿Recargar todos los bots?")) return;
                      try {
                        const data = await botFetch("/api/bot/reload", {
                          method: "POST",
                        });
                        setBotMsg(
                          data.message || data.error || "Recarga solicitada",
                        );
                        await cargarBotStats();
                      } catch {
                        setBotMsg("No se pudieron recargar los bots");
                      }
                    }}
                    disabled={botLoading}
                  >
                    <RotateCw size={15} />
                    Recargar cuentas
                  </button>
                </div>
              </div>
              {botStats.length === 0 ? (
                <section className="fs-panel">
                  <EmptyState
                    icon={Bot}
                    title={
                      botLoading
                        ? "Consultando cuentas…"
                        : "No hay cuentas disponibles"
                    }
                    description="Actualiza para volver a consultar el administrador de bots."
                    action={
                      <button
                        className="fs-button"
                        onClick={cargarBotStats}
                        disabled={botLoading}
                      >
                        Actualizar cuentas
                      </button>
                    }
                  />
                </section>
              ) : (
                <div className="fs-bot-grid">
                  {botStats.map((bot) => (
                    <section
                      key={bot.account_id}
                      className={`fs-panel fs-bot-card ${selectedBotId === bot.account_id ? "is-selected" : ""}`}
                    >
                      <div className="fs-bot-identity">
                        <span className="fs-bot-avatar">
                          <Bot size={25} />
                        </span>
                        <div>
                          <h3>{bot.display_name || "Cuenta Fortnite"}</h3>
                          <small title={bot.account_id}>
                            {bot.account_id.slice(0, 12)}…
                          </small>
                        </div>
                        <span
                          className={`fs-badge ${bot.online ? "tone-green" : "tone-muted"}`}
                        >
                          {bot.online ? "Conectado" : "Desconectado"}
                        </span>
                      </div>
                      <div className="fs-bot-balance">
                        <strong>{number(bot.pavos)}</strong>
                        <span>V-Bucks</span>
                        {bot.is_pagado && (
                          <span className="fs-badge tone-orange">
                            Envíos pausados
                          </span>
                        )}
                      </div>
                      <div className="fs-slot-heading">
                        <span>Cupos de regalo</span>
                        <strong>
                          {bot.gifts_remaining ?? 0}
                          <small> / 5 disponibles</small>
                        </strong>
                        <button
                          className="fs-icon-button"
                          title="Sincronizar cupos"
                          onClick={() =>
                            sincronizarGifts(bot.account_id, bot.display_name)
                          }
                        >
                          <RefreshCw size={14} />
                        </button>
                      </div>
                      <div
                        className="fs-slots"
                        aria-label={`${bot.gifts_remaining ?? 0} de 5 cupos disponibles`}
                      >
                        {Array.from({ length: 5 }, (_, index) => (
                          <span
                            key={index}
                            className={
                              index < Number(bot.gifts_remaining ?? 0)
                                ? "is-available"
                                : ""
                            }
                          />
                        ))}
                      </div>
                      <div className="fs-bot-mini-stats">
                        <span>
                          <Users size={14} />
                          {number(bot.friends_count)} amigos
                        </span>
                        <span>
                          <Gift size={14} />
                          {number(bot.gifts_sent)} enviados
                        </span>
                      </div>
                      {bot.error && (
                        <p className="fs-inline-error">
                          <CircleAlert size={15} />
                          {bot.error}
                        </p>
                      )}
                      <button
                        className={`fs-button fs-full-width ${selectedBotId === bot.account_id ? "fs-button-primary" : ""}`}
                        onClick={() => setSelectedBotId(bot.account_id)}
                      >
                        {selectedBotId === bot.account_id && (
                          <Check size={16} />
                        )}
                        {selectedBotId === bot.account_id
                          ? "Cuenta seleccionada"
                          : "Seleccionar cuenta"}
                      </button>
                    </section>
                  ))}
                </div>
              )}

              <section className="fs-panel fs-bot-console">
                <div
                  className="fs-console-tabs"
                  role="tablist"
                  aria-label="BotManager"
                >
                  {botViews.map((view) => (
                    <button
                      role="tab"
                      aria-selected={tabComando === view.id}
                      key={view.id}
                      className={tabComando === view.id ? "is-active" : ""}
                      onClick={() => {
                        setTabComando(view.id);
                        setGiftSearch("");
                      }}
                    >
                      <view.icon size={17} />
                      {view.label}
                      {view.count > 0 && <span>{view.count}</span>}
                    </button>
                  ))}
                </div>
                <div
                  className="fs-console-content"
                  role="tabpanel"
                  aria-label={
                    botViews.find((view) => view.id === tabComando)?.label
                  }
                >
                  {["pendientes", "historial"].includes(tabComando) && (
                    <>
                      <div className="fs-section-heading">
                        <div>
                          <h2>
                            {tabComando === "pendientes"
                              ? "Cola de entregas"
                              : "Historial de regalos"}
                          </h2>
                          <p>
                            {tabComando === "pendientes"
                              ? "Regalos de pedidos pagados que aún no están registrados como entregados."
                              : "Últimas 30 entregas registradas, con pedido o envío directo."}
                          </p>
                        </div>
                        <div className="fs-inline-actions">
                          <label className="fs-search">
                            <Search size={16} />
                            <input
                              aria-label="Buscar regalos"
                              placeholder="Producto, Epic o pedido…"
                              value={giftSearch}
                              onChange={(event) =>
                                setGiftSearch(event.target.value)
                              }
                            />
                          </label>
                          <button
                            className="fs-button"
                            onClick={
                              tabComando === "pendientes"
                                ? cargarPendientes
                                : cargarHistorialGifts
                            }
                          >
                            <RefreshCw size={15} />
                            Actualizar
                          </button>
                          {tabComando === "pendientes" && (
                            <button
                              className="fs-button fs-button-primary"
                              disabled={scanLoading}
                              onClick={retryPending}
                            >
                              <ScanLine size={16} />
                              {scanLoading ? "Solicitando…" : "Escanear ahora"}
                            </button>
                          )}
                        </div>
                      </div>
                      {(tabComando === "pendientes"
                        ? pendientesLoading
                        : historialLoading) && (
                        <div className="fs-fetching" role="status">
                          <LoaderCircle size={15} className="fs-spin" />
                          Actualizando entregas…
                        </div>
                      )}
                      <div className="fs-gift-list">
                        {(tabComando === "pendientes"
                          ? visiblePending
                          : visibleHistory
                        ).map((item) => (
                          <div key={item.id} className="fs-gift-row">
                            <span
                              className={`fs-gift-icon ${tabComando === "historial" ? "tone-green" : Number(item.bot_gift_attempts) >= 5 ? "tone-orange" : "tone-yellow"}`}
                            >
                              {tabComando === "historial" ? (
                                <PackageCheck size={21} />
                              ) : (
                                <Gift size={21} />
                              )}
                            </span>
                            <div className="fs-gift-info">
                              <h3>{item.nombre_producto}</h3>
                              <div>
                                <span>
                                  <Users size={13} />
                                  {item.pedidos?.username_fortnite ||
                                    "Sin usuario"}
                                </span>
                                {item.pedidos?.id ? <button
                                  className="fs-text-button"
                                  onClick={() => {
                                    setTabActivo("pedidos");
                                    setSelectedOrderId(item.pedidos?.id);
                                  }}
                                >
                                  Pedido #
                                  {String(item.pedidos?.id || "").slice(0, 8)}
                                </button> : <span>Envío directo</span>}
                                {item.pavos > 0 && (
                                  <span>{number(item.pavos)} V-Bucks</span>
                                )}
                                {tabComando === "historial" && item.bot_display_name && <span>Bot: {item.bot_display_name}</span>}
                                {tabComando === "historial" && item.via && <span>{item.via}</span>}
                              </div>
                              {tabComando === "historial" ? (
                                <small>
                                  Entregado{" "}
                                  {formatDate(item.delivered_at, true)}
                                </small>
                              ) : (
                                item.bot_gift_attempts > 0 && (
                                  <small className="fs-warning-text">
                                    {item.bot_gift_attempts} intentos fallidos
                                    {Number(item.bot_gift_attempts) >= 5
                                      ? " · Requiere revisión manual"
                                      : ""}
                                  </small>
                                )
                              )}
                            </div>
                            {tabComando === "historial" ? (
                              <span className="fs-badge tone-green">
                                <Check size={14} />
                                Entregado
                              </span>
                            ) : (
                              <div className="fs-inline-actions">
                                <button
                                  className="fs-button"
                                  onClick={() => abrirMarcarFecha(item)}
                                  disabled={sendingItemId !== null}
                                >
                                  <Check size={15} />
                                  Ya enviado
                                </button>
                                <button
                                  className="fs-button fs-button-primary"
                                  onClick={() =>
                                    enviarRegaloDesdePendiente(item)
                                  }
                                  disabled={sendingItemId !== null}
                                >
                                  <Send size={15} />
                                  {sendingItemId === String(item.id)
                                    ? "Enviando…"
                                    : "Enviar"}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {(tabComando === "pendientes"
                        ? visiblePending
                        : visibleHistory
                      ).length === 0 &&
                        !(tabComando === "pendientes"
                          ? pendientesLoading
                          : historialLoading) && (
                          <EmptyState
                            icon={PackageCheck}
                            title={
                              giftSearch
                                ? "Sin coincidencias"
                                : tabComando === "pendientes"
                                  ? "Todas las entregas al día"
                                  : "Todavía no hay entregas registradas"
                            }
                            description={
                              giftSearch
                                ? "Prueba con otro producto o usuario."
                                : tabComando === "pendientes"
                                  ? "Los próximos pedidos pagados aparecerán aquí."
                                  : "Las entregas confirmadas aparecerán aquí."
                            }
                          />
                        )}
                      <div className="fs-panel-footer">
                        <RefreshCw size={13} />
                        Actualización de esta vista cada 30 segundos
                        <span>Escaneo automático cada 5 minutos</span>
                      </div>
                    </>
                  )}

                  {tabComando === "herramientas" && (
                    <div className="fs-tools-grid">
                      <section className="fs-tool-section">
                        <div className="fs-section-heading">
                          <div>
                            <h2>Enviar un regalo</h2>
                            <p>Envío directo a una cuenta Epic.</p>
                          </div>
                          <Gift size={21} />
                        </div>
                        <label>
                          Usuario Epic
                          <input
                            value={regaloEpicName}
                            onChange={(event) =>
                              setRegaloEpicName(event.target.value)
                            }
                            placeholder="Nombre del destinatario"
                          />
                        </label>
                        <div className="fs-catalog-picker">
                          <span>
                            {regaloSelectedItem
                              ? "Producto seleccionado"
                              : "Selecciona un producto de la tienda"}
                          </span>
                          {regaloSelectedItem && (
                            <div className="fs-selected-product">
                              {regaloSelectedItem.imagen && (
                                <img src={regaloSelectedItem.imagen} alt="" />
                              )}
                              <div>
                                <strong>{regaloSelectedItem.nombre}</strong>
                                <small>
                                  {number(regaloSelectedItem.precio_vbucks)}{" "}
                                  V-Bucks
                                </small>
                              </div>
                            </div>
                          )}
                          <button
                            className="fs-button"
                            onClick={() => setTabComando("tienda")}
                          >
                            <ShoppingBag size={15} />
                            Explorar tienda
                          </button>
                        </div>
                        <button
                          className="fs-button fs-button-primary fs-full-width"
                          disabled={
                            regaloLoading ||
                            !regaloSelectedItem ||
                            !regaloEpicName.trim()
                          }
                          onClick={enviarRegaloManual}
                        >
                          <Send size={16} />
                          {regaloLoading ? "Enviando regalo…" : "Enviar regalo"}
                        </button>
                      </section>
                      <section className="fs-tool-section">
                        <div className="fs-section-heading">
                          <div>
                            <h2>Comprobar amistad</h2>
                            <p>
                              Verifica si el destinatario cumple las 48 horas.
                            </p>
                          </div>
                          <Users size={21} />
                        </div>
                        <label>
                          Usuario Epic
                          <input
                            value={friendInput}
                            onChange={(event) => {
                              setFriendInput(event.target.value);
                              setFriendResult(null);
                            }}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") verificarAmigo();
                            }}
                            placeholder="Buscar usuario de Fortnite"
                          />
                        </label>
                        <div className="fs-inline-actions">
                          <button
                            className="fs-button fs-button-primary"
                            onClick={verificarAmigo}
                            disabled={friendLoading}
                          >
                            {friendLoading ? "Consultando…" : "Comprobar"}
                          </button>
                          <button
                            className="fs-button"
                            onClick={agregarAmigo}
                            disabled={friendLoading}
                          >
                            Agregar amigo
                          </button>
                        </div>
                        {friendResult?.error && (
                          <p className="fs-inline-error">
                            {friendResult.error}
                          </p>
                        )}
                        {friendResult && !friendResult.error && (
                          <div className="fs-friend-results">
                            {(friendResult.bots || []).map((bot) => (
                              <div key={bot.bot_account_id}>
                                <span>{bot.bot_display_name}</span>
                                <span
                                  className={`fs-badge ${bot.es_amigo && bot.tiempo_amistad_horas >= 48 ? "tone-green" : "tone-orange"}`}
                                >
                                  {!bot.es_amigo
                                    ? "Sin amistad"
                                    : bot.tiempo_amistad_horas >= 48
                                      ? "Puede recibir regalos"
                                      : `${Math.max(0, Math.ceil(48 - Number(bot.tiempo_amistad_horas || 0)))} h restantes`}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                      <section className="fs-tool-section fs-account-settings">
                        <div className="fs-section-heading">
                          <div>
                            <h2>Ajustes de la cuenta</h2>
                            <p>
                              {selectedBot?.display_name ||
                                "Selecciona una cuenta arriba"}
                            </p>
                          </div>
                          <Settings2 size={21} />
                        </div>
                        {selectedBot && (
                          <>
                            <div className="fs-settings-fields">
                              <label>
                                Saldo registrado en V-Bucks
                                <div className="fs-input-action">
                                  <input
                                    type="number"
                                    min="0"
                                    value={pavosInput[selectedBotId] ?? ""}
                                    onChange={(event) =>
                                      setPavosInput((previous) => ({
                                        ...previous,
                                        [selectedBotId]: event.target.value,
                                      }))
                                    }
                                    placeholder={String(selectedBot.pavos || 0)}
                                  />
                                  <button
                                    className="fs-button"
                                    onClick={() =>
                                      setPavos(
                                        selectedBotId,
                                        selectedBot.display_name,
                                      )
                                    }
                                  >
                                    Guardar saldo
                                  </button>
                                </div>
                              </label>
                              <label>
                                Cupos usados en las últimas 24 horas
                                <div className="fs-input-action">
                                  <select
                                    value={slotsInput[selectedBotId] ?? ""}
                                    onChange={(event) =>
                                      setSlotsInput((previous) => ({
                                        ...previous,
                                        [selectedBotId]: event.target.value,
                                      }))
                                    }
                                  >
                                    <option value="">
                                      Selecciona una cantidad
                                    </option>
                                    {Array.from({ length: 6 }, (_, index) => (
                                      <option value={index} key={index}>
                                        {index} usados
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    className="fs-button"
                                    onClick={() =>
                                      ajustarSlots(
                                        selectedBotId,
                                        selectedBot.display_name,
                                      )
                                    }
                                  >
                                    Ajustar cupos
                                  </button>
                                </div>
                              </label>
                            </div>
                            {selectedBot.is_pagado && (
                              <button
                                className="fs-button"
                                onClick={() =>
                                  reactivarBot(
                                    selectedBotId,
                                    selectedBot.display_name,
                                  )
                                }
                              >
                                Reactivar envíos de esta cuenta
                              </button>
                            )}
                            {selectedBot.gift_timestamps?.length > 0 && (
                              <div className="fs-slot-timeline">
                                <h3>Próximas liberaciones de cupos</h3>
                                {selectedBot.gift_timestamps.map(
                                  (timestamp, index) => (
                                    <div key={`${timestamp}-${index}`}>
                                      <span>
                                        Cupo {index + 1}
                                        <small>
                                          Usado {formatDate(timestamp, true)}
                                        </small>
                                      </span>
                                      <strong>
                                        {formatDate(
                                          new Date(
                                            new Date(timestamp).getTime() +
                                              86400000,
                                          ),
                                          true,
                                        )}
                                      </strong>
                                    </div>
                                  ),
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </section>
                    </div>
                  )}

                  {tabComando === "tienda" && (
                    <>
                      <div className="fs-section-heading">
                        <div>
                          <h2>Tienda de Fortnite</h2>
                          <p>
                            {catalog.length} productos en el catálogo consultado
                          </p>
                        </div>
                        <div className="fs-inline-actions">
                          <label className="fs-search">
                            <Search size={16} />
                            <input
                              aria-label="Buscar producto"
                              value={tiendaBusqueda}
                              onChange={(event) =>
                                setTiendaBusqueda(event.target.value)
                              }
                              placeholder="Buscar un producto…"
                            />
                          </label>
                          <button
                            className="fs-button"
                            onClick={cargarTienda}
                            disabled={tiendaLoading}
                          >
                            <RefreshCw size={15} />
                            Actualizar
                          </button>
                        </div>
                      </div>
                      {tiendaLoading ? (
                        <EmptyState
                          icon={LoaderCircle}
                          title="Consultando el catálogo…"
                        />
                      ) : catalog.length === 0 ? (
                        <EmptyState
                          icon={ShoppingBag}
                          title="Sin productos para mostrar"
                          description="Actualiza el catálogo o cambia la búsqueda."
                        />
                      ) : (
                        <div className="fs-catalog-grid">
                          {catalog.map((item) => (
                            <button
                              className={`fs-catalog-card ${regaloSelectedItem?.offer_id === item.offer_id ? "is-selected" : ""}`}
                              key={item.offer_id}
                              onClick={() => {
                                setRegaloSelectedItem(item);
                                setTabComando("herramientas");
                              }}
                            >
                              {item.imagen ? (
                                <img src={item.imagen} alt="" loading="lazy" />
                              ) : (
                                <div className="fs-product-placeholder">
                                  <Gift size={35} />
                                </div>
                              )}
                              <div>
                                <small>{item.seccion || "Fortnite"}</small>
                                <h3>{item.nombre}</h3>
                                <span>
                                  {number(item.precio_vbucks)} V-Bucks
                                </span>
                                <p>Seleccionar para regalar</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  {tabComando === "amigos" && (
                    <>
                      <div className="fs-section-heading">
                        <div>
                          <h2>
                            Amigos de {selectedBot?.display_name || "la cuenta"}
                          </h2>
                          <p>
                            {friendsList.length} cuentas en la lista consultada
                          </p>
                        </div>
                        <div className="fs-inline-actions">
                          <label className="fs-search">
                            <Search size={16} />
                            <input
                              value={friendSearch}
                              onChange={(event) =>
                                setFriendSearch(event.target.value)
                              }
                              placeholder="Buscar amigo…"
                              aria-label="Buscar amigo"
                            />
                          </label>
                          <button
                            className="fs-button"
                            onClick={() => cargarAmigos(selectedBotId)}
                            disabled={friendsLoading || !selectedBotId}
                          >
                            <RefreshCw size={15} />
                            Actualizar
                          </button>
                        </div>
                      </div>
                      {friendsLoading ? (
                        <EmptyState
                          icon={LoaderCircle}
                          title="Consultando amistades…"
                        />
                      ) : !visibleFriends.length ? (
                        <EmptyState
                          icon={Users}
                          title="Sin amigos para mostrar"
                          description="Selecciona una cuenta y actualiza su lista de amigos."
                        />
                      ) : (
                        <div className="fs-friends-grid">
                          {visibleFriends.map((friend) => (
                            <div className="fs-friend-card" key={friend.id}>
                              <span className="fs-customer-avatar">
                                {String(friend.display_name || "?")
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </span>
                              <div>
                                <h3>{friend.display_name || friend.id}</h3>
                                <span
                                  className={`fs-badge ${friend.can_gift ? "tone-green" : "tone-muted"}`}
                                >
                                  {friend.can_gift
                                    ? "Puede recibir regalos"
                                    : friend.hours != null
                                      ? `${Number(friend.hours).toFixed(0)} h de amistad`
                                      : "Antigüedad sin confirmar"}
                                </span>
                              </div>
                              <button
                                className="fs-icon-button fs-danger-text"
                                aria-label={`Eliminar amigo ${friend.display_name}`}
                                onClick={() =>
                                  eliminarAmigo(
                                    selectedBotId,
                                    friend.display_name,
                                  )
                                }
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </section>
            </>
          )}
          <footer className="fs-admin-footer">
            <span>
              <Zap size={13} />
              Flashstore · Administración
            </span>
            <span>Horarios de Chile · Importes en CLP</span>
          </footer>
        </main>
      </div>

      {selectedOrder && (
        <AdminDialog
          title={`Pedido #${selectedOrder.id.slice(0, 8).toUpperCase()}`}
          onClose={() => setSelectedOrderId(null)}
          wide
        >
          <div className="fs-detail-meta">
            <StatusBadge state={selectedOrder.estado} />
            <span>{formatDate(selectedOrder.created_at, true)}</span>
          </div>
          <section className="fs-detail-section">
            <h3>Cliente</h3>
            <div className="fs-detail-grid">
              <div>
                <small>Correo</small>
                <strong>{selectedOrder.correo || "—"}</strong>
              </div>
              <div>
                <small>Usuario Epic</small>
                <strong>{selectedOrder.username_fortnite || "—"}</strong>
              </div>
              <div>
                <small>Teléfono</small>
                <strong>{selectedOrder.telefono || "—"}</strong>
              </div>
              <div>
                <small>ID completo</small>
                <code>{selectedOrder.id}</code>
              </div>
            </div>
          </section>
          <section className="fs-detail-section">
            <h3>Productos del pedido</h3>
            {(selectedOrder.pedido_items || []).map((item) => (
              <div className="fs-detail-product" key={item.id}>
                {item.imagen_url && <img src={item.imagen_url} alt="" />}
                <div>
                  <strong>{item.nombre_producto}</strong>
                  <small>
                    {item.cantidad || 1} unidad(es) · {number(item.pavos)}{" "}
                    V-Bucks
                  </small>
                  {item.entregado && (
                    <small className="fs-success-text">
                      Entregado {formatDate(item.delivered_at, true)}
                    </small>
                  )}
                </div>
                <strong>
                  {CLP.format(
                    Number(item.precio_unitario || 0) *
                      Number(item.cantidad || 1),
                  )}
                </strong>
              </div>
            ))}
            <div className="fs-detail-total">
              <span>Total del pedido</span>
              <strong>
                {CLP.format(calcularTotal(selectedOrder.pedido_items || []))}
              </strong>
            </div>
          </section>
          <section className="fs-detail-section">
            <h3>Gestionar pedido</h3>
            <div className="fs-detail-grid">
              <label>
                Estado del pago
                <select
                  value={selectedOrder.estado || "Pendiente de pago"}
                  onChange={(event) =>
                    cambiarEstadoPedido(selectedOrder.id, event.target.value)
                  }
                >
                  {[
                    "Pendiente de pago",
                    "Pendiente",
                    "No Pagado",
                    "Pagado",
                    "Rechazado",
                    "Anulado",
                  ].map((state) => (
                    <option key={state}>{state}</option>
                  ))}
                </select>
              </label>
              <label>
                Entrega del pedido
                <select
                  value={selectedOrder.entregado ? "si" : "no"}
                  onChange={(event) =>
                    cambiarEntregado(selectedOrder.id, event.target.value)
                  }
                >
                  <option value="no">Sin completar</option>
                  <option value="si">Completada</option>
                </select>
              </label>
            </div>
            <button
              className="fs-button fs-full-width"
              onClick={() => {
                setTabActivo("bot");
                setTabComando("pendientes");
                setGiftSearch(selectedOrder.id);
                setSelectedOrderId(null);
              }}
            >
              <Gift size={16} />
              Ver regalos de este pedido
            </button>
          </section>
          <button
            className="fs-button fs-button-danger"
            onClick={async () => {
              await eliminarPedido(selectedOrder.id);
            }}
          >
            <Trash2 size={15} />
            Eliminar pedido
          </button>
        </AdminDialog>
      )}

      {marcarFechaItem && (
        <AdminDialog
          title="Registrar una entrega anterior"
          onClose={() => setMarcarFechaItem(null)}
        >
          <div className="fs-mark-summary">
            <PackageCheck size={32} />
            <h3>{marcarFechaItem.nombre_producto}</h3>
            <p>{marcarFechaItem.pedidos?.username_fortnite}</p>
          </div>
          <p className="fs-dialog-copy">
            Confirma la fecha en que el cliente recibió el regalo. Esta acción
            registra la entrega del ítem.
          </p>
          <label>
            Fecha y hora de entrega
            <input
              type="datetime-local"
              value={marcarFechaValue}
              onChange={(event) => setMarcarFechaValue(event.target.value)}
            />
          </label>
          <button
            className="fs-button fs-button-primary fs-full-width"
            onClick={confirmarMarcarEntregado}
          >
            <Check size={16} />
            Confirmar entrega
          </button>
        </AdminDialog>
      )}
      {settingsOpen && (
        <AdminDialog
          title="Ajustes de métricas"
          onClose={() => setSettingsOpen(false)}
        >
          <p className="fs-dialog-copy">
            Recalcula los acumulados de la tienda o ajusta los importes
            iniciales.
          </p>
          <div className="fs-settings-list">
            <button className="fs-button" onClick={recalcularIngresosTotales}>
              <Wallet size={16} />
              Recalcular ingresos
            </button>
            <button className="fs-button" onClick={recalcularPavosGastados}>
              <Gift size={16} />
              Recalcular V-Bucks enviados
            </button>
            <button className="fs-button" onClick={cambiarIngresosBaseInicial}>
              Cambiar base inicial de ingresos
            </button>
            <button className="fs-button" onClick={cambiarPavosBaseInicial}>
              Cambiar base inicial de V-Bucks
            </button>
            <button className="fs-button" onClick={actualizarPavosExistentes}>
              Actualizar V-Bucks de pedidos existentes
            </button>
          </div>
        </AdminDialog>
      )}
    </div>
  );
};

function Metric({ icon: Icon, label, value, detail, tone = "muted" }) {
  return (
    <section className="fs-metric">
      <div>
        <span>{label}</span>
        <span className={`fs-metric-icon tone-${tone}`}>
          <Icon size={19} />
        </span>
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </section>
  );
}
function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="fs-empty">
      <span>
        <Icon size={27} />
      </span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
function StatusBadge({ state }) {
  const paid = state === "Pagado";
  return (
    <span
      className={`fs-badge ${paid ? "tone-green" : isAwaitingPayment(state) ? "tone-orange" : "tone-muted"}`}
    >
      {paid ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}
      {isAwaitingPayment(state) ? "Sin pagar" : state || "Sin estado"}
    </span>
  );
}
function AdminDialog({ title, onClose, children, wide = false }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.showModal();
    return () => {
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={`fs-admin fs-dialog ${wide ? "fs-dialog-wide" : ""}`}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="fs-dialog-inner">
        <header>
          <h2>{title}</h2>
          <button
            className="fs-icon-button"
            onClick={onClose}
            aria-label="Cerrar panel"
            autoFocus
          >
            <X size={20} />
          </button>
        </header>
        <div className="fs-dialog-body">{children}</div>
      </div>
    </dialog>
  );
}
function number(value) {
  return Number(value || 0).toLocaleString("es-CL");
}
function dayKey(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Santiago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);
}
function formatDate(value, time = false) {
  if (!value) return "Sin fecha registrada";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Fecha no disponible"
    : date.toLocaleString("es-CL", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
        timeZone: "America/Santiago",
      });
}
function formatTime(value) {
  return new Date(value).toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Santiago",
  });
}
function isAwaitingPayment(state) {
  return ["pendiente", "pendiente de pago", "no pagado"].includes(
    String(state || "").toLowerCase(),
  );
}
function orderIsDelivered(order) {
  return Boolean(
    order.entregado ||
      (order.pedido_items?.length > 0 &&
        order.pedido_items.every((item) => item.entregado === true)),
  );
}

export default Dashboard;
