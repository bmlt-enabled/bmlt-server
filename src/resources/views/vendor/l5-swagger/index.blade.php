<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $documentationTitle }}</title>
    <link rel="stylesheet" type="text/css" href="{{ l5_swagger_asset($documentation, 'swagger-ui.css') }}">
    <link rel="icon" type="image/png" href="{{ l5_swagger_asset($documentation, 'favicon-32x32.png') }}" sizes="32x32"/>
    <link rel="icon" type="image/png" href="{{ l5_swagger_asset($documentation, 'favicon-16x16.png') }}" sizes="16x16"/>
    <style>
    html
    {
        box-sizing: border-box;
        overflow: -moz-scrollbars-vertical;
        overflow-y: scroll;
    }
    *,
    *:before,
    *:after
    {
        box-sizing: inherit;
    }

    body {
      margin:0;
      background: #fafafa;
    }
    </style>
</head>

<body @if($documentationConfig['ui']['display']['dark_mode'] ?? false) id="dark-mode" @endif>
<div id="swagger-ui"></div>

@if($documentationConfig['ui']['display']['dark_mode'] ?? false)
<script>
    // Default Swagger UI's built-in theme toggle to dark
    const nativeMatchMedia = window.matchMedia.bind(window);
    window.matchMedia = (query) => query === '(prefers-color-scheme: dark)' ? { matches: true, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : nativeMatchMedia(query);
</script>
@endif
<script src="{{ l5_swagger_asset($documentation, 'swagger-ui-bundle.js') }}"></script>
<script src="{{ l5_swagger_asset($documentation, 'swagger-ui-standalone-preset.js') }}"></script>
<script>
    window.onload = function() {
        // Build a system
        const ui = SwaggerUIBundle({
            dom_id: '#swagger-ui',
            url: @json(route($documentation === 'semantic' ? 'openapi-semantic' : 'openapi')),
            operationsSorter: @json($operationsSorter ?? null),
            configUrl: @json($configUrl ?? null),
            validatorUrl: @json($validatorUrl ?? null),
            oauth2RedirectUrl: "{{ route('l5-swagger.'.$documentation.'.oauth2_callback', [], $useAbsolutePath) }}",

            requestInterceptor: function(request) {
                request.headers['X-CSRF-TOKEN'] = '{{ csrf_token() }}';
                return request;
            },

            presets: [
                SwaggerUIBundle.presets.apis,
                SwaggerUIStandalonePreset
            ],

            plugins: [
                SwaggerUIBundle.plugins.DownloadUrl
            ],

            layout: "StandaloneLayout",
            docExpansion : @json($documentationConfig['ui']['display']['doc_expansion'] ?? 'none'),
            deepLinking: true,
            filter: {!! ($documentationConfig['ui']['display']['filter'] ?? false) ? 'true' : 'false' !!},
            persistAuthorization: @json((bool) ($documentationConfig['ui']['authorization']['persist_authorization'] ?? false)),

        })

        window.ui = ui

        @if(in_array('oauth2', array_column($documentationConfig['securityDefinitions']['securitySchemes'] ?? [], 'type')))
        ui.initOAuth({
            usePkceWithAuthorizationCodeGrant: @json((bool) ($documentationConfig['ui']['authorization']['oauth2']['use_pkce_with_authorization_code_grant'] ?? false))
        })
        @endif
    }
</script>
</body>
</html>
