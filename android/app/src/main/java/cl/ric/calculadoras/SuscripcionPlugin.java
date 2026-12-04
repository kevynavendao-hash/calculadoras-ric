package cl.ric.calculadoras;

import android.content.Intent;
import android.net.Uri;
import android.util.Base64;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Suscripción de la app con Google Play Billing.
 *
 * En Play Console hay UNA suscripción (id SUSCRIPCION) con dos planes base: "mensual" y "anual".
 * La prueba gratis es una oferta dentro de cada plan base; Google solo la entrega a quien
 * todavía no la ha usado, así que aquí basta con elegir la oferta más barata disponible.
 *
 * Verificación: Google Play firma cada compra. Si se configura la clave pública de licencias
 * (PLAY_CLAVE_LICENCIA al compilar), la app comprueba esa firma antes de dar acceso.
 */
@CapacitorPlugin(name = "Suscripcion")
public class SuscripcionPlugin extends Plugin {
    static final String SUSCRIPCION = "suscripcion_ric";

    private BillingClient cliente;
    private PluginCall compraPendiente;

    @Override
    public void load() {
        cliente = BillingClient.newBuilder(getContext())
            .setListener(this::alActualizarCompras)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().enablePrepaidPlans().build())
            .enableAutoServiceReconnection()
            .build();
    }

    @Override
    protected void handleOnDestroy() {
        if (cliente != null) cliente.endConnection();
    }

    private interface Listo { void ok(); }

    private void conectar(PluginCall call, Listo listo) {
        if (cliente.isReady()) { listo.ok(); return; }
        cliente.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult r) {
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) listo.ok();
                else call.reject("Google Play no está disponible: " + r.getDebugMessage(), codigo(r));
            }
            @Override
            public void onBillingServiceDisconnected() { /* se reconecta solo (enableAutoServiceReconnection) */ }
        });
    }

    private static String codigo(BillingResult r) { return String.valueOf(r.getResponseCode()); }

    /** Precios y prueba gratis de cada plan, tal como los muestra Google Play al usuario. */
    @PluginMethod
    public void planes(PluginCall call) {
        conectar(call, () -> detalles(call, (det) -> {
            JSArray lista = new JSArray();
            for (ProductDetails.SubscriptionOfferDetails o : det.getSubscriptionOfferDetails()) {
                JSObject p = new JSObject();
                p.put("plan", o.getBasePlanId());
                p.put("oferta", o.getOfferId());
                int diasPrueba = 0;
                for (ProductDetails.PricingPhase f : o.getPricingPhases().getPricingPhaseList()) {
                    if (f.getPriceAmountMicros() == 0) diasPrueba += dias(f.getBillingPeriod()) * Math.max(1, f.getBillingCycleCount());
                    else {
                        p.put("precio", f.getFormattedPrice());
                        p.put("micros", f.getPriceAmountMicros());
                        p.put("moneda", f.getPriceCurrencyCode());
                        p.put("periodo", f.getBillingPeriod());
                    }
                }
                p.put("diasPrueba", diasPrueba);
                lista.put(p);
            }
            JSObject r = new JSObject();
            r.put("planes", lista);
            call.resolve(r);
        }));
    }

    /** Días aproximados de un periodo ISO 8601 (P7D, P2W, P1M). */
    static int dias(String periodo) {
        if (periodo == null) return 0;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("P(?:(\\d+)Y)?(?:(\\d+)M)?(?:(\\d+)W)?(?:(\\d+)D)?").matcher(periodo);
        if (!m.matches()) return 0;
        int[] mult = {365, 30, 7, 1};
        int total = 0;
        for (int i = 0; i < 4; i++) if (m.group(i + 1) != null) total += Integer.parseInt(m.group(i + 1)) * mult[i];
        return total;
    }

    private interface ConDetalles { void con(ProductDetails d); }

    private void detalles(PluginCall call, ConDetalles sigue) {
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(QueryProductDetailsParams.Product.newBuilder()
                .setProductId(SUSCRIPCION).setProductType(BillingClient.ProductType.SUBS).build()))
            .build();
        cliente.queryProductDetailsAsync(params, (r, resultado) -> {
            List<ProductDetails> lista = resultado != null ? resultado.getProductDetailsList() : null;
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK || lista == null || lista.isEmpty()
                    || lista.get(0).getSubscriptionOfferDetails() == null) {
                call.reject("La suscripción no está disponible en Google Play todavía.", codigo(r));
                return;
            }
            sigue.con(lista.get(0));
        });
    }

    /** Abre la ventana de pago de Google Play para el plan "mensual" o "anual". */
    @PluginMethod
    public void comprar(PluginCall call) {
        String plan = call.getString("plan", "mensual");
        conectar(call, () -> detalles(call, (det) -> {
            ProductDetails.SubscriptionOfferDetails mejor = null;
            long mejorPrimerPago = Long.MAX_VALUE;
            for (ProductDetails.SubscriptionOfferDetails o : det.getSubscriptionOfferDetails()) {
                if (!plan.equals(o.getBasePlanId())) continue;
                // La oferta con prueba gratis (primer pago 0) gana; Google solo la ofrece a quien puede usarla
                long primer = o.getPricingPhases().getPricingPhaseList().get(0).getPriceAmountMicros();
                if (primer < mejorPrimerPago) { mejor = o; mejorPrimerPago = primer; }
            }
            if (mejor == null) { call.reject("No existe el plan " + plan + " en Google Play."); return; }
            BillingFlowParams params = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(BillingFlowParams.ProductDetailsParams.newBuilder()
                    .setProductDetails(det).setOfferToken(mejor.getOfferToken()).build()))
                .build();
            if (compraPendiente != null) compraPendiente.reject("Se inició otra compra.");
            compraPendiente = call;
            call.setKeepAlive(true);
            BillingResult r = cliente.launchBillingFlow(getActivity(), params);
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) terminarCompra(r, null);
        }));
    }

    private void alActualizarCompras(BillingResult r, List<Purchase> compras) {
        if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && compras != null) {
            reconocer(compras, () -> terminarCompra(r, compras));
        } else terminarCompra(r, compras);
    }

    private void terminarCompra(BillingResult r, List<Purchase> compras) {
        PluginCall call = compraPendiente;
        compraPendiente = null;
        if (call == null) { // compra que terminó fuera de la ventana (por ejemplo, un pago pendiente aprobado)
            notifyListeners("cambio", estadoDe(compras));
            return;
        }
        call.setKeepAlive(false);
        int c = r.getResponseCode();
        if (c == BillingClient.BillingResponseCode.OK || c == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            if (compras != null) call.resolve(estadoDe(compras));
            else consultarYResolver(call);
        } else if (c == BillingClient.BillingResponseCode.USER_CANCELED) {
            call.reject("Compra cancelada.", "cancelada");
        } else {
            call.reject("No se pudo completar la compra: " + r.getDebugMessage(), codigo(r));
        }
    }

    /** Estado actual de la suscripción (también sirve para "Restaurar compra"). */
    @PluginMethod
    public void estado(PluginCall call) {
        conectar(call, () -> consultarYResolver(call));
    }

    private void consultarYResolver(PluginCall call) {
        cliente.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),
            (r, compras) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    call.reject("No se pudo consultar Google Play: " + r.getDebugMessage(), codigo(r));
                    return;
                }
                reconocer(compras, () -> call.resolve(estadoDe(compras)));
            });
    }

    /** Google reembolsa las compras que no se reconocen en 3 días: se reconocen aquí. */
    private void reconocer(List<Purchase> compras, Runnable listo) {
        List<Purchase> faltan = new ArrayList<>();
        for (Purchase p : compras) if (valida(p) && !p.isAcknowledged()) faltan.add(p);
        if (faltan.isEmpty()) { listo.run(); return; }
        final int[] quedan = {faltan.size()};
        for (Purchase p : faltan) {
            cliente.acknowledgePurchase(
                AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
                (r) -> { if (--quedan[0] == 0) listo.run(); });
        }
    }

    private JSObject estadoDe(List<Purchase> compras) {
        JSObject r = new JSObject();
        boolean activa = false;
        boolean pendiente = false;
        if (compras != null) for (Purchase p : compras) {
            if (!p.getProducts().contains(SUSCRIPCION)) continue;
            if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) pendiente = true;
            if (valida(p)) {
                activa = true;
                r.put("renovacionAutomatica", p.isAutoRenewing());
                r.put("desde", p.getPurchaseTime());
                r.put("pedido", p.getOrderId());
            }
        }
        r.put("activa", activa);
        r.put("pendiente", pendiente);
        return r;
    }

    private boolean valida(Purchase p) {
        return p.getProducts().contains(SUSCRIPCION)
            && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED
            && firmaCorrecta(p.getOriginalJson(), p.getSignature());
    }

    /** Comprueba que la compra viene firmada por Google Play (si hay clave configurada). */
    static boolean firmaCorrecta(String json, String firma) {
        String clave = BuildConfig.PLAY_CLAVE_LICENCIA;
        if (clave == null || clave.isEmpty()) return true;
        try {
            PublicKey pub = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(clave, Base64.DEFAULT)));
            Signature s = Signature.getInstance("SHA1withRSA");
            s.initVerify(pub);
            s.update(json.getBytes("UTF-8"));
            return s.verify(Base64.decode(firma, Base64.DEFAULT));
        } catch (Exception e) {
            return false;
        }
    }

    /** Abre la pantalla de Google Play para cambiar de plan o cancelar. */
    @PluginMethod
    public void gestionar(PluginCall call) {
        String url = "https://play.google.com/store/account/subscriptions?sku=" + SUSCRIPCION + "&package=" + getContext().getPackageName();
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

}
