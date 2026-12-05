import 'dart:js_interop';
import 'package:flutter/widgets.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'core/supabase/supabase_config.dart';

@JS('setFunnelReader')
external void setReader(JSFunction reader);

Future<JSAny?> readPeriod(JSString choice) async {
  final period = choice.toDart;
  if (!const {'today','week','month','year','all'}.contains(period)) {
    return 'unavailable'.toJS;
  }
  final client = Supabase.instance.client;
  if (client.auth.currentSession == null) return 'login'.toJS;
  try {
    final result = await client.rpc('admin_internal_product_summary',
        params: {'p_period': period});
    if (result is! Map) return 'unavailable'.toJS;
    // Only aggregate sections used by this view cross the rendering boundary.
    return {for (final key in const ['from','to','status','new_first_launch_observed',
      'activation_24h','retention','onboarding_funnel','premium_funnel'])
      key: result[key]}.jsify();
  } catch (_) {
    return 'unavailable'.toJS;
  }
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Supabase.initialize(url: SupabaseConfig.url, publishableKey: SupabaseConfig.anonKey);
    setReader(((JSString p) => readPeriod(p).toJS).toJS);
  } catch (_) {
    setReader(((JSString _) => 'unavailable'.toJS).toJS);
  }
}
