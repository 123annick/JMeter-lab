/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 25.255110100148485, "KoPercent": 74.74488989985151};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.2592347813661046, 2000, 4000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.2992666193517861, 2000, 4000, "T01 Open home page"], "isController": true}, {"data": [0.20706006322444678, 2000, 4000, "T06 Checkout"], "isController": true}, {"data": [0.27050395256917, 2000, 4000, "T04 View product details"], "isController": true}, {"data": [0.24490835030549898, 2000, 4000, "05 GET cart page"], "isController": false}, {"data": [0.2600851916812829, 2000, 4000, "04 GET product details"], "isController": false}, {"data": [0.2558956347215253, 2000, 4000, "T05 Add to cart"], "isController": true}, {"data": [0.2363919129082426, 2000, 4000, "06a GET checkout information"], "isController": false}, {"data": [0.22046829781636412, 2000, 4000, "06b GET checkout overview"], "isController": false}, {"data": [0.2705969412925506, 2000, 4000, "03 GET product list"], "isController": false}, {"data": [0.21049812533476164, 2000, 4000, "06c GET checkout complete"], "isController": false}, {"data": [0.2903689506468615, 2000, 4000, "01 GET home page"], "isController": false}, {"data": [0.27935813274981763, 2000, 4000, "02 GET products page after login"], "isController": false}, {"data": [0.2798343886994642, 2000, 4000, "T03 Search product (browse list)"], "isController": true}, {"data": [0.2888675623800384, 2000, 4000, "T02 Login"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 31653, 23659, 74.74488989985151, 267.3105866742517, 85, 5128, 303.0, 325.0, 331.0, 355.0, 106.09422553528094, 940.9408028229617, 21.58143617625223], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Open home page", 4227, 2962, 70.07333806482139, 380.5020108824225, 0, 5128, 308.0, 764.2000000000003, 828.5999999999999, 1029.5600000000059, 14.085727329376756, 782.8539796053531, 4.55031244689111], "isController": true}, {"data": ["T06 Checkout", 3796, 3010, 79.29399367755532, 753.2352476290831, 260, 3047, 895.0, 942.0, 958.0, 1141.1499999999987, 13.544275795137477, 67.67463209058536, 7.616641144038163], "isController": true}, {"data": ["T04 View product details", 4048, 2953, 72.949604743083, 240.91749011857698, 0, 1297, 293.5, 320.0, 327.0, 342.0, 13.876557599026448, 22.74031977379463, 2.605299291474556], "isController": true}, {"data": ["05 GET cart page", 3928, 2966, 75.5091649694501, 248.96817718940932, 85, 1437, 294.0, 322.0, 329.0, 348.0, 13.773563734290844, 22.966056152562906, 2.421134250168312], "isController": false}, {"data": ["04 GET product details", 3991, 2953, 73.99148083187171, 244.35830618892496, 86, 1297, 294.0, 320.0, 327.0, 342.0, 13.854848676308244, 23.029016318979163, 2.6383745037891675], "isController": false}, {"data": ["T05 Add to cart", 3986, 2966, 74.41043652784747, 245.34545910687393, 0, 1437, 294.0, 322.0, 329.0, 348.0, 13.84571029605366, 22.750425541314822, 2.398401977164651], "isController": true}, {"data": ["06a GET checkout information", 3858, 2946, 76.36080870917574, 249.75064800414722, 86, 1323, 295.0, 322.0, 328.0499999999997, 346.0, 13.687743473664044, 22.86311668907748, 2.5798188382980083], "isController": false}, {"data": ["06b GET checkout overview", 3801, 2963, 77.95317021836358, 252.59458037358613, 86, 1385, 296.0, 321.0, 329.0, 347.98, 13.59544171772558, 22.78353122015602, 2.5624221206260125], "isController": false}, {"data": ["03 GET product list", 4054, 2957, 72.94030587074495, 247.56018746916664, 86, 1321, 294.0, 320.0, 328.0, 352.0, 13.868315995087592, 23.00102830022475, 2.5055063077062543], "isController": false}, {"data": ["06c GET checkout complete", 3734, 2948, 78.95018746652383, 256.2889662560253, 86, 1402, 296.0, 322.0, 328.0, 346.9500000000003, 13.585987585594632, 22.814308141131995, 2.560640238300551], "isController": false}, {"data": ["01 GET home page", 4174, 2962, 70.96310493531385, 385.33325347388524, 89, 5128, 308.0, 771.5, 829.0, 1038.0, 13.990514337428145, 787.4354642905025, 4.5769421726524655], "isController": false}, {"data": ["02 GET products page after login", 4113, 2964, 72.06418672501823, 246.87041089229314, 86, 1445, 294.0, 320.5999999999999, 327.0, 345.8600000000001, 13.960924346928799, 23.11263107459743, 2.5222373087713166], "isController": false}, {"data": ["T03 Search product (browse list)", 4106, 2957, 72.01656113005357, 244.42523136872916, 0, 1321, 294.0, 320.0, 328.0, 351.7899999999995, 13.953219673156193, 22.848766243641023, 2.488920373450822], "isController": true}, {"data": ["T02 Login", 4168, 2964, 71.11324376199616, 243.61276391554742, 0, 1445, 294.0, 320.0, 327.0, 345.3100000000004, 14.051932815039073, 22.956320388198133, 2.505179421950751], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["429/Unknown Error", 23649, 99.95773278667737, 74.71329731778978], "isController": false}, {"data": ["The operation lasted too long: It took 3,103 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.004226721332262564, 0.0031592582061731904], "isController": false}, {"data": ["The operation lasted too long: It took 4,348 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.004226721332262564, 0.0031592582061731904], "isController": false}, {"data": ["The operation lasted too long: It took 5,128 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.004226721332262564, 0.0031592582061731904], "isController": false}, {"data": ["Assertion failed", 7, 0.029587049325837948, 0.022114807443212335], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 31653, 23659, "429/Unknown Error", 23649, "Assertion failed", 7, "The operation lasted too long: It took 3,103 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 4,348 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 5,128 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["05 GET cart page", 3928, 2966, "429/Unknown Error", 2966, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["04 GET product details", 3991, 2953, "429/Unknown Error", 2953, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["06a GET checkout information", 3858, 2946, "429/Unknown Error", 2946, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["06b GET checkout overview", 3801, 2963, "429/Unknown Error", 2963, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["03 GET product list", 4054, 2957, "429/Unknown Error", 2957, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["06c GET checkout complete", 3734, 2948, "429/Unknown Error", 2948, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["01 GET home page", 4174, 2962, "429/Unknown Error", 2952, "Assertion failed", 7, "The operation lasted too long: It took 3,103 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 4,348 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 5,128 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1], "isController": false}, {"data": ["02 GET products page after login", 4113, 2964, "429/Unknown Error", 2964, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
